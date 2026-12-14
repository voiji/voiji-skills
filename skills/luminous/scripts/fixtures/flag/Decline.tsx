export const Offer = () => (
  <div>
    <button className="bg-blue-600 text-white px-6 py-3">Accept offer</button>
    <a className="text-[9px] text-gray-300 opacity-30">No thanks</a>
    <a style={{ opacity: 0.3, fontSize: 8 }}>No thanks</a>
    <button className="pointer-events-none text-sm">Decline</button>
    <span className="close-x w-2 h-2" aria-label="Close">×</span>
    <p className="serviceFee invisible">Service fee €4.99</p>
    <small className="terms text-[7px]">Renews at €19.99/month</small>
  </div>
);
