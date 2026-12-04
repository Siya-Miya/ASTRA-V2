import { useState } from "react";
import { askKnowledge } from "../services/missionApi";

function InformationList({ title, items }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <section className="assist-answer-section">
      <h3>{title}</h3>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function AstraAssist() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isLoading) return;

    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await askKnowledge(trimmedQuestion);
      setResult(response.data || null);
    } catch (requestError) {
      setError(requestError.message || "ASTRA Assist could not process the question.");
    } finally {
      setIsLoading(false);
    }
  }

  const answer = result?.answer;

  return (
    <section className="astra-assist-page">
      <div className="overview-heading">
        <div>
          <span className="eyebrow">KNOWLEDGE SUPPORT SYSTEM</span>
          <h1>ASTRA Assist</h1>
          <p>Ask a health-related question and retrieve information from ASTRA's onboard knowledge base.</p>
        </div>
        <span className="assist-mode-label">LOCAL KNOWLEDGE BASE</span>
      </div>

      <section className="overview-panel assist-question-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">RESEARCH DATABASE</span>
            <h2>What would you like to understand?</h2>
          </div>
          <span className="panel-status">OFFLINE-CAPABLE</span>
        </div>

        <form className="assist-form" onSubmit={handleSubmit}>
          <label htmlFor="assist-question">HEALTH QUESTION</label>
          <textarea
            id="assist-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Example: What can a decrease in oxygen saturation indicate?"
            maxLength={500}
            rows={4}
            required
          />
          <div className="assist-form-footer">
            <span>{question.length}/500 characters</span>
            <button className="action-button" type="submit" disabled={isLoading || !question.trim()}>
              {isLoading ? "SEARCHING KNOWLEDGE BASE..." : "ASK ASTRA"}
            </button>
          </div>
        </form>
      </section>

      {error && <div className="inline-error assist-error" role="alert">{error}</div>}

      {isLoading && (
        <section className="overview-panel assist-loading" aria-live="polite">
          <span className="assist-loading-indicator" />
          <p>Searching locally stored research information...</p>
        </section>
      )}

      {result && (
        <section className="overview-panel assist-result" aria-live="polite">
          {result.found ? (
            <>
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">KNOWLEDGE MATCH</span>
                  <h2>{result.topic?.title || "Reference information"}</h2>
                </div>
                <span className="data-status">{result.evidence?.confidence || "Unrated"} confidence</span>
              </div>

              <p className="assist-explanation">{answer?.explanation}</p>

              <InformationList title="SPACEFLIGHT CONTEXT" items={answer?.spaceflightContext ? [answer.spaceflightContext] : []} />
              <InformationList title="WARNING SIGNS IN THE SOURCE" items={answer?.warningSigns} />

              {answer?.escalationGuidance && (
                <section className="assist-answer-section">
                  <h3>ESCALATION GUIDANCE</h3>
                  <p>{answer.escalationGuidance}</p>
                </section>
              )}

              <InformationList title="GENERAL REFERENCE ACTIONS" items={answer?.generalActions} />

              {answer?.measurementNotes && (
                <section className="assist-answer-section">
                  <h3>MEASUREMENT NOTES</h3>
                  <p>{answer.measurementNotes}</p>
                </section>
              )}

              <div className="assist-source">
                <span className="eyebrow">SOURCE</span>
                <strong>{result.source?.title || "Source details unavailable"}</strong>
                {result.source?.organisation && <span>{result.source.organisation}</span>}
                {result.source?.date && <span>Published/updated: {result.source.date}</span>}
                {result.source?.url && (
                  <a href={result.source.url} target="_blank" rel="noreferrer">Open source reference ↗</a>
                )}
              </div>

              {result.evidence?.confidenceReason && (
                <p className="assist-confidence-note">Evidence note: {result.evidence.confidenceReason}</p>
              )}
            </>
          ) : (
            <>
              <span className="eyebrow">NO SUFFICIENT KNOWLEDGE MATCH</span>
              <h2>ASTRA couldn't find a reliable match.</h2>
              <p>{result.message}</p>
              <p className="assist-escalation-note">{result.recommendation}</p>
            </>
          )}

          <p className="data-disclaimer">
            {result.disclaimer || "ASTRA Assist provides reference information, not a diagnosis or a replacement for mission-approved medical guidance."}
          </p>
        </section>
      )}

      {!result && !error && !isLoading && (
        <section className="assist-guidance">
          <span className="eyebrow">SYSTEM LIMITATIONS</span>
          <p>ASTRA Assist searches locally stored reference cards. It does not browse the internet, diagnose conditions, or determine whether a symptom has been detected by a sensor.</p>
        </section>
      )}
    </section>
  );
}

export default AstraAssist;
