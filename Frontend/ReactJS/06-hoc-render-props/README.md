# Module 6 — Higher-Order Components (HOC) and Render Props

## 1. Exercise Objective
Implement `withLogger` HOC wrapping `StudentList` and `CourseList`, alongside a Render Props example (`DataFilterProvider`).

## 2. Normal Components vs HOC vs Render Props

| Pattern | How Logic Is Shared | Pros | Trade-offs |
|---|---|---|---|
| Normal Component | Props & JSX composition | Simple, explicit data flow | Reusable behavior must be re-implemented per component |
| Higher-Order Component (`withLogger`) | Function taking a component and returning an enhanced component | Cleanly decorates cross-cutting concerns (logging, auth) | Wrapper nesting in DevTools, static prop collision risk |
| Render Props (`DataFilterProvider`) | Passes shared state/callbacks via a `render(...)` function prop | Caller controls exact JSX output dynamically | Verbose JSX nesting when chained |

## 3. Files Implemented
- [HocAndRenderPropsDemo.jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/06-hoc-render-props/HocAndRenderPropsDemo.jsx)
