interface ConsultationTranscriptProps {
  transcript: string[];
}

function ConsultationTranscript({ transcript }: ConsultationTranscriptProps) {
  return (
    <section className="panel transcript-panel" aria-labelledby="transcript-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Source material</p>
          <h3 id="transcript-title">Consultation transcript</h3>
        </div>
        <span className="panel-icon transcript-icon" aria-hidden="true">
          T
        </span>
      </div>
      <p className="panel-description">
        Fictional conversation provided for documentation review.
      </p>
      <div className="transcript-content">
        {transcript.map((line, index) => {
          const separator = line.indexOf(":");
          const speaker = separator >= 0 ? line.slice(0, separator) : "";
          const statement =
            separator >= 0 ? line.slice(separator + 1).trim() : line;

          return (
            <p className="transcript-line" key={`${speaker}-${index}`}>
              {speaker && <span className="transcript-speaker">{speaker}</span>}
              <span>{statement}</span>
            </p>
          );
        })}
      </div>
      <p className="transcript-footnote">
        Demo transcript · No real patient information
      </p>
    </section>
  );
}

export default ConsultationTranscript;
