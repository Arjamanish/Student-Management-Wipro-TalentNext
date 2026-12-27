import React, { Component, useEffect, useRef, useState } from 'react';

/**
 * Class component explicitly demonstrating componentDidMount, componentDidUpdate, and componentWillUnmount.
 */
export class LifecycleClassDemo extends Component {
  constructor(props) {
    super(props);
    this.state = { ticks: 0 };
  }

  componentDidMount() {
    this.props.onLog?.('Class: componentDidMount() executed');
    this.timerId = setInterval(() => {
      this.setState((prev) => ({ ticks: prev.ticks + 1 }));
    }, 5000);
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.ticks !== this.state.ticks) {
      this.props.onLog?.(`Class: componentDidUpdate() — ticks=${this.state.ticks}`);
    }
  }

  componentWillUnmount() {
    clearInterval(this.timerId);
    this.props.onLog?.('Class: componentWillUnmount() cleaned up interval');
  }

  render() {
    return (
      <div className="card" style={{ marginBottom: 0 }}>
        <h4 style={{ marginTop: 0 }}>Class Lifecycle Component</h4>
        <p>Background ticks since mount: <strong>{this.state.ticks}</strong></p>
        <button type="button" className="btn btn-secondary" onClick={() => this.setState((s) => ({ ticks: s.ticks + 1 }))}>
          Trigger Update (`componentDidUpdate`)
        </button>
      </div>
    );
  }
}

export function EventsRefsLifecycleDemo() {
  const [noteInput, setNoteInput] = useState('');
  const [submittedNotes, setSubmittedNotes] = useState([]);
  const [showClassDemo, setShowClassDemo] = useState(true);
  const [effectCount, setEffectCount] = useState(0);
  const [lifecycleLogs, setLifecycleLogs] = useState([]);

  const quickInputRef = useRef(null);
  const boxRef = useRef(null);

  const appendLog = (entry) => {
    setLifecycleLogs((prev) => [`${new Date().toLocaleTimeString()} — ${entry}`, ...prev].slice(0, 8));
  };

  // Equivalent to componentDidMount + componentWillUnmount
  useEffect(() => {
    appendLog('Hooks: useEffect([]) mounted');
    return () => {
      // Cleanup runs on unmount
    };
  }, []);

  // Equivalent to componentDidUpdate on effectCount
  useEffect(() => {
    if (effectCount > 0) {
      appendLog(`Hooks: useEffect([effectCount]) updated -> ${effectCount}`);
    }
  }, [effectCount]);

  const handleFocusAndMeasure = () => {
    quickInputRef.current?.focus();
    const rect = boxRef.current?.getBoundingClientRect();
    const currentValue = quickInputRef.current?.value ?? '';
    appendLog(`Ref read="${currentValue || '(empty)'}", box width=${Math.round(rect?.width ?? 0)}px`);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const refValue = quickInputRef.current?.value?.trim();
    const text = noteInput.trim() || refValue;
    if (!text) return;
    setSubmittedNotes((prev) => [text, ...prev]);
    setNoteInput('');
    if (quickInputRef.current) {
      quickInputRef.current.value = '';
    }
  };

  return (
    <section>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Module 4: Events, Refs (`useRef`) &amp; Lifecycle</h2>
        <p style={{ marginBottom: 0 }}>
          Demonstrates `onClick`, `onChange`, `onSubmit`, `useRef` DOM focus/measurement, class lifecycle methods, and `useEffect` equivalents.
        </p>
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.25rem' }}>
        <article className="card" ref={boxRef} style={{ marginBottom: 0 }}>
          <h3 style={{ marginTop: 0 }}>Events &amp; `useRef` Demo</h3>
          <form onSubmit={handleFormSubmit}>
            <div className="form-group">
              <label htmlFor="ref-note-input">Advisor Note (via `onChange` &amp; `useRef`)</label>
              <input
                id="ref-note-input"
                ref={quickInputRef}
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Enter student evaluation note"
              />
            </div>
            <div className="btn-row">
              <button type="submit" className="btn">Submit Note (`onSubmit`)</button>
              <button type="button" className="btn btn-secondary" onClick={handleFocusAndMeasure}>
                Focus &amp; Inspect DOM (`useRef`)
              </button>
            </div>
          </form>
          {submittedNotes.length > 0 && (
            <ul style={{ marginTop: '0.75rem' }}>
              {submittedNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          )}
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginTop: 0 }}>Functional `useEffect` &amp; Class Lifecycle</h3>
          <div className="btn-row" style={{ marginBottom: '0.75rem' }}>
            <button type="button" className="btn" onClick={() => setEffectCount((c) => c + 1)}>
              Increment `useEffect` State ({effectCount})
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowClassDemo((s) => !s)}>
              {showClassDemo ? 'Unmount Class Demo' : 'Mount Class Demo'}
            </button>
          </div>
          {showClassDemo && <LifecycleClassDemo onLog={appendLog} />}
        </article>
      </div>

      <section className="card">
        <h3 style={{ marginTop: 0 }}>Lifecycle Event Log</h3>
        <ul aria-live="polite">
          {lifecycleLogs.map((log, index) => (
            <li key={index}>{log}</li>
          ))}
        </ul>
      </section>
    </section>
  );
}
