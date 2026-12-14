window.addEventListener("beforeunload", (e) => {
  if (dirty) { e.preventDefault(); e.returnValue = "Are you sure you want to leave? You have unsaved changes."; }
});
async function save() { await api.save(doc); }
