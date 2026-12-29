# Consent — cookie banners, privacy choices, preselection

Consent surfaces are where dark patterns meet hard law. Two instruments work together in the EU. The ePrivacy Directive (Art. 5(3)) requires consent before storing or reading non-essential cookies and similar identifiers on a device. GDPR defines what counts as valid consent. Under GDPR, consent extracted through a dark pattern is not consent at all, so the downstream processing is unlawful. The pattern does not only annoy users. It voids the legal basis that it exists to collect. Design to the strictest applicable standard. A banner that satisfies GDPR satisfies nearly everything else.

## What valid consent requires (the design spec)

- Freely given → refusing costs the same as accepting. "Reject all" appears wherever "Accept all" does: same layer, same element class, same size. A first layer with Accept-all + "Settings" but no Reject-all is the single most common violation on the web. The scanner rule is `cookie-banner-asymmetry`. If no reject control exists in the file, it reports `likely`. If a reject control exists but appears to sit on another layer, it reports `signal`. Read the code to find the layer. EDPB guidance plus multiple DPA decisions treat this layout as invalid.
- Specific & granular → one consent per purpose (analytics ≠ marketing ≠ personalization ≠ sale to third parties). Bundling any of these with terms acceptance invalidates it.
- Informed → who processes, for what, how long, and how to withdraw. Put this in the first layer or one tap away, in language that a skimmer parses.
- Unambiguous & affirmative → no pre-ticked boxes (CJEU *Planet49*: pre-ticked = no consent). No "continuing to browse implies consent". Silence is not consent. Ignoring the banner must mean *no* non-essential processing.
- Withdrawable as easily as given → a persistent, findable control (footer "Privacy choices" link or equivalent) that reopens the same granular panel. Consent that takes 1 click to give and a support ticket to withdraw fails "freely given" retroactively.

## Patterns specific to this surface

- Asymmetric layers: accept in layer 1, reject buried in layer 2 behind "Manage options". Fix: mirror the buttons.
- Legitimate-interest stuffing: every purpose duplicated as "legitimate interest" toggles, pre-enabled, so rejecting consent still leaves processing on. Treat pre-enabled LI toggles for ad purposes as `high`. After the *TCF* rulings, this is under active enforcement.
- Consent walls: content blocked unless the user accepts tracking. "Consent or pay" is contested territory. Note it and cite the legal reference, but do not adjudicate it.
- Nag loops: re-prompting on every visit after rejection. A rejection persists exactly as long as an acceptance does.
- Color-coded steering: accept in the saturated CTA color of the brand, reject in disabled-gray. Equal class means equal *apparent operability*. Emphasis via layout position is tolerable. Emphasis via feigned disabledness is not.
- Preselection outside banners: account-creation forms with pre-checked marketing consent (`prechecked-marketing`), and privacy settings that default to public/shared. Defaults on privacy surfaces must be the protective option. This is also the GDPR data-protection-by-default requirement (Art. 25).

## The honest banner (reference implementation spec)

Layer 1: plain-language sentence on what is used and why · three peer buttons: Accept all / Reject all / Customize · link to policy. Essential cookies are exempt and not asked about. Asking consent for essentials teaches users that consent is noise.
Layer 2 (Customize): per-purpose toggles, all optional purposes OFF, purpose descriptions one sentence each. "Save choices" persists exactly what is shown.
Persistence: choice stored ≥ 6 months, reopenable from a permanent footer link, versioned so that material changes re-prompt. Nothing else causes a re-prompt.

Consent rate will drop against an asymmetric banner. State it. What is preserved: lawful basis that survives audit, analytics data you are allowed to keep, and a first screen that does not open the relationship with a trick.
