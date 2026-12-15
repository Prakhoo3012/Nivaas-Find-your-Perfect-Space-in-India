import { useEffect, useState } from "react";

export default function ComingSoonToast() {
  const [feature, setFeature] = useState(null);

  useEffect(() => {
    let timer;
    const show = (e) => {
      setFeature(e.detail);
      clearTimeout(timer);
      timer = setTimeout(() => setFeature(null), 3000);
    };
    window.addEventListener("coming-soon", show);
    return () => {
      window.removeEventListener("coming-soon", show);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="coming-soon-wrap" role="status">
      {feature && <div className="coming-soon">🚧 {feature}: coming soon</div>}
    </div>
  );
}
