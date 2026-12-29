const [secs, setSecs] = useState(600);
useEffect(() => { const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 600)), 1000); return () => clearInterval(t); }, []);
return <p>Your cart is reserved for {secs}s</p>;
