window.addEventListener("beforeunload", (e) => {
  e.returnValue = "Wait! Take 20% off before you go";
});
document.addEventListener("mouseleave", (e) => { if (e.clientY <= 0) openOffer(); });
setInterval(() => showUpsellModal(), 60000);
window.addEventListener("popstate", () => { history.pushState(null, "", location.href); });
