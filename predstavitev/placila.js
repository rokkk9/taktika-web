// Plačilo s kartico na predstavitveni strani (docs/placila.md).
// Ko imaš povezavo za plačilo (npr. Stripe Payment Link), jo prilepi med narekovaje in shrani.
// Prazno = gumb »Plačaj s kartico« se ne pokaže, ostane samo »Pošlji mi predračun«.
window.TAKTIKA_PAY = {
  first: '', // prva ekipa – 500 € na sezono
  extra: '', // vsaka naslednja ekipa istega kluba – 350 € (neobvezno)
};
