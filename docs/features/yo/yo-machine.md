# yo-machine

Source: [`src/features/yo/yo-machine.js`](../../../src/features/yo/yo-machine.js).
The [pure state model](../../../src/features/yo/yo-state.js) owns the 18 states,
priorities, legal action chains, and cooldowns. [YoCloud](./YoCloud.md) owns
frame interpolation through `yo-pose.js`.

- Give real activity and explicit reactions bounded lifetimes. Requested
  reactions or actual clipboard feedback outrank narration and automatic life.
  Only actual pending work enters a waiting state. Reading is quiet studying
  except for a permitted deliberate action. Skip stale automatic chains after
  context, visibility or motion preference changes.
- Preserve the state model's activity clock. Fine-pointer activity interrupts
  an automatic chain only over the reading card. Side whitespace and Yo
  himself do not interrupt it. Keyboard input always counts. Hover and focus
  on the mascot can postpone a new chain. Animation frames never count as
  user activity.
- Start the automatic draw after 12s. The model weights gentle, academic,
  emotion and snack chains at 60/25/10/5, filters cooldowns and recent groups,
  leaves 18–32s between chains, and caps starts at two per minute. Wait at
  45s of genuine inactivity and sleep at 90s.
- Cancel all remaining actions in an interrupted chain. Stop the discrete
  scheduler while hidden or offscreen, and release listeners and its timer
  on unmount. Reset browsing on return instead of replaying missed steps.
- Check [state tests](../../../tests/unit/yo-state.test.ts) and
  [mascot interactions](../../../tests/e2e/mascot.spec.ts).
