# Module 4 — Events, Refs, and Lifecycle

## 1. Exercise Objective
Demonstrate React event handlers (`onClick`, `onChange`, `onSubmit`), `useRef` for focusing and reading DOM elements, class lifecycle methods (`componentDidMount`, `componentDidUpdate`, `componentWillUnmount`), and functional `useEffect` equivalents.

## 2. Class Lifecycle vs `useEffect`
- `componentDidMount()` -> `useEffect(() => { ... }, [])`
- `componentDidUpdate()` -> `useEffect(() => { ... }, [dependency])`
- `componentWillUnmount()` -> cleanup function returned from `useEffect`

## 3. Files Implemented
- [EventsRefsLifecycleDemo.jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/04-events-refs-lifecycle/EventsRefsLifecycleDemo.jsx)
