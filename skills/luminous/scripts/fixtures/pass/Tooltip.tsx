export const Tip = () => <span onMouseEnter={open} onMouseLeave={close}><Popover open={isOpen} /></span>;
el.addEventListener("mouseleave", () => closePopup());
