from datetime import datetime

from fastapi.testclient import TestClient
import pytest

NOTE_PAYLOAD = {
    "patient_name": "Alex Morgan",
    "consultation_date": "2025-12-18",
    "transcript": (
        "Clinician: What should be included in the visit record?\n"
        "Alex Morgan: Please include my questions about my changed work schedule."
    ),
    "subjective": "Alex Morgan describes a recent change in work schedule.",
    "objective": "No measurements or examination findings are supplied.",
    "assessment": "Fictional documentation summary only.",
    "plan": "Follow-up details are not supplied in this example.",
}


def test_health_endpoint_is_preserved(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.parametrize(
    "origin",
    ["http://localhost:5173", "http://127.0.0.1:5173"],
)
def test_cors_allows_vite_origins(client: TestClient, origin: str) -> None:
    response = client.options(
        "/api/notes",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin


def test_cors_rejects_unapproved_origin(client: TestClient) -> None:
    response = client.options(
        "/api/notes",
        headers={
            "Origin": "http://example.invalid",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_create_note_returns_created_note(client: TestClient) -> None:
    response = client.post("/api/notes", json=NOTE_PAYLOAD)

    assert response.status_code == 201
    note = response.json()
    assert note["id"] == 1
    assert note["patient_name"] == "Alex Morgan"
    assert note["consultation_date"] == "2025-12-18"
    assert note["status"] == "Draft"
    assert note["created_at"]
    assert note["updated_at"]


def test_retrieve_notes_and_single_note(client: TestClient) -> None:
    created = client.post("/api/notes", json=NOTE_PAYLOAD).json()

    list_response = client.get("/api/notes")
    detail_response = client.get(f"/api/notes/{created['id']}")

    assert list_response.status_code == 200
    assert len(list_response.json()) == 1
    assert list_response.json()[0]["id"] == created["id"]
    assert detail_response.status_code == 200
    assert detail_response.json()["patient_name"] == "Alex Morgan"


def test_update_soap_content_preserves_status_and_updates_timestamp(
    client: TestClient,
) -> None:
    payload = {**NOTE_PAYLOAD, "status": "In Review"}
    created = client.post("/api/notes", json=payload).json()
    updated_payload = {
        **NOTE_PAYLOAD,
        "subjective": "Updated fictional patient-reported content.",
        "assessment": "Updated fictional documentation summary.",
    }

    response = client.put(
        f"/api/notes/{created['id']}",
        json=updated_payload,
    )

    assert response.status_code == 200
    updated = response.json()
    assert updated["subjective"] == updated_payload["subjective"]
    assert updated["assessment"] == updated_payload["assessment"]
    assert updated["status"] == "In Review"
    assert datetime.fromisoformat(updated["updated_at"]) > datetime.fromisoformat(
        created["updated_at"]
    )


def test_put_rejects_status_field_in_content_update(
    client: TestClient,
) -> None:
    created = client.post("/api/notes", json=NOTE_PAYLOAD).json()
    payload_with_status = {**NOTE_PAYLOAD, "status": "Reviewed"}

    response = client.put(
        f"/api/notes/{created['id']}",
        json=payload_with_status,
    )

    assert response.status_code == 422
    assert any(
        error["loc"][-1] == "status"
        for error in response.json()["detail"]
    )


def test_update_review_status(client: TestClient) -> None:
    created = client.post("/api/notes", json=NOTE_PAYLOAD).json()

    response = client.patch(
        f"/api/notes/{created['id']}/status",
        json={"status": "Reviewed"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "Reviewed"
    assert datetime.fromisoformat(response.json()["updated_at"]) > datetime.fromisoformat(
        created["updated_at"]
    )


@pytest.mark.parametrize(
    ("method", "path", "body"),
    [
        ("get", "/api/notes/999", None),
        ("put", "/api/notes/999", NOTE_PAYLOAD),
        ("patch", "/api/notes/999/status", {"status": "Reviewed"}),
    ],
)
def test_missing_note_returns_404(
    client: TestClient,
    method: str,
    path: str,
    body: dict[str, str] | None,
) -> None:
    response = getattr(client, method)(path, json=body) if body else getattr(
        client, method
    )(path)

    assert response.status_code == 404
    assert "was not found" in response.json()["detail"]


@pytest.mark.parametrize("invalid_status", ["reviewed", "Pending", ""])
def test_create_rejects_invalid_status(
    client: TestClient,
    invalid_status: str,
) -> None:
    response = client.post(
        "/api/notes",
        json={**NOTE_PAYLOAD, "status": invalid_status},
    )

    assert response.status_code == 422
    assert response.json()["detail"]


def test_status_endpoint_rejects_invalid_status(client: TestClient) -> None:
    created = client.post("/api/notes", json=NOTE_PAYLOAD).json()

    response = client.patch(
        f"/api/notes/{created['id']}/status",
        json={"status": "Pending"},
    )

    assert response.status_code == 422
    assert response.json()["detail"]


def test_create_requires_note_fields(client: TestClient) -> None:
    incomplete_payload = {key: value for key, value in NOTE_PAYLOAD.items() if key != "plan"}

    response = client.post("/api/notes", json=incomplete_payload)

    assert response.status_code == 422
    assert any(error["loc"][-1] == "plan" for error in response.json()["detail"])
