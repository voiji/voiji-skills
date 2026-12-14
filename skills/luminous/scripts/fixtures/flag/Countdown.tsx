// One component that says "countdown" on many lines must yield ONE signal, not one per line.
const countdownA = useCountdown(deadlineFromServer);
const countdownB = useCountdown(deadlineFromServer);
const countdownC = useCountdown(deadlineFromServer);
const countdownD = useCountdown(deadlineFromServer);
export const Countdown = () => <time>{countdownA}</time>;
