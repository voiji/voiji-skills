const tick = () => setWait((s) => (s > 0 ? s - 1 : 0)); // sign-in code resend
const interval = () => setRest((s) => (s > 0 ? s - 1 : 45));
return <p>Next set in {rest}s</p>;
