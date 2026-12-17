// JustDry – forbindelse til databasen (Supabase → Project Settings → API).
// Brug KUN "Project URL" og "Publishable key" (sb_publishable_…) her. De er beregnet til browseren;
// sikkerheden ligger i databasens regler (RLS). Læg ALDRIG service_role- eller Stripe-nøgler her.
window.JUSTDRY = {
  supabaseUrl: "https://kcbhtmhgbdbjtfhyfogb.supabase.co",
  supabaseAnonKey: "sb_publishable_vXGCextcplNLrGtkz6p0Mw_KZU9eye0", // "Publishable key" (sikker at vise offentligt)
  paymentsEnabled: false, // sæt til true, når Stripe og Edge Functions er sat op (se README)
  prepay: true,           // v12.83: kunden betaler hele kurven ved bestilling (virker først når paymentsEnabled er true)
  addressSuggest: true,   // adresseforslag + adressetjek (DanskAdresseAPI via Supabase Edge Function)
  addressFn: "swift-api", // navnet på Edge Function i Supabase (koden ligger i supabase/functions/address-suggest)
  googleReviews: false,   // sæt til true, når google-reviews, GOOGLE_PLACES_KEY og GOOGLE_PLACE_ID er sat op (se README)
  googleLogin: true,      // «Fortsæt med Google» på Min konto (Google Cloud-projekt "JustDry" + Supabase-provider Google)
  passkey: false           // Face ID / fingeraftryk (Supabase → Authentication → Passkeys: RP ID justdry.dk, slået til 3. dec)
};
