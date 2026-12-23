# GA4 i Consent Mode v2 — wdrożenie Luzik

## Konfiguracja

- Strumień WWW: `https://luzikkielce.pl/`, ID strumienia `10299544017`, ID pomiaru `G-8JQS28X4VG`.
- Tag `gtag.js` ładuje się z `https://www.googletagmanager.com/gtag/js?id=G-8JQS28X4VG`, a nie z `/gtm.js` (ten adres służy kontenerom `GTM-…`).
- Poprzedni kod ładowania GTM bez zgody został usunięty. Nie instalować równolegle kolejnego tagu GA4 w GTM/Hostingerze.
- Na domenie produkcyjnej nie trzeba dodawać ID do zmiennych środowiskowych. Na localhost i domenach podglądu nie wysyłamy danych do rzeczywistego strumienia. `NEXT_PUBLIC_GA4_TEST_MODE=true` pozwala na świadomy test prawdziwego strumienia, ale **może zanieczyścić raporty**; używać tylko za zgodą właściciela GA4.

## Obowiązkowy krok w panelu GA4 (przed publikacją lub równolegle z nią)

1. W Administracji GA4 otworzyć **Strumienie danych** → WWW `luzikkielce.pl` (ID `10299544017`).
2. W ustawieniach **Pomiaru zaawansowanego / Enhanced Measurement** wyłączyć automatyczne zdarzenia (w szczególności „Zmiany strony na podstawie zdarzeń historii przeglądarki”). Kod sam emituje `page_view` i zdarzenia biznesowe. `send_page_view: false` zapobiega domyślnej odsłonie po konfiguracji tagu, ale nie wyłącza pomiaru zmian historii ustawionego w panelu. Wyłączenie pomiaru zaawansowanego zapobiega też automatycznym eventom przekazującym pełne adresy URL, wyszukiwania lub linki.
3. Zweryfikować istniejące zdarzenia kluczowe i ich warunki. `generate_lead` oznaczyć jako zdarzenie kluczowe, jeśli jeszcze nim nie jest. Nie oznaczać kliknięcia CTA jako potwierdzonego leada. Zachować istniejące nazwy, jeśli odpowiadają tym samym działaniom.
4. Sprawdzić połączone usługi reklamowe i konfigurację Google tagu. Brak osobnych tagów Ads, Meta i UET w nowym kodzie; sygnały reklamowe są domyślnie odrzucone i zależą wyłącznie od decyzji użytkownika. Nie dodawać tagów, które ignorują zgodę.
5. Zalecane: włączyć mechanizm redakcji danych w ustawieniach strumienia (e-mail i parametry zapytania) jako dodatkową ochronę, a nie zamiast filtrowania w kodzie.

Oficjalne informacje: <https://developers.google.com/tag-platform/security/concepts/consent-mode>, <https://developers.google.com/analytics/devguides/collection/ga4/views>, <https://developers.google.com/tag-platform/security/guides/privacy>.

## Logika aplikacji

- Domyślne `denied` dla wszystkich czterech sygnałów, oddzielne opcje analityki, marketingu i map zewnętrznych. Decyzja wersjonowana w `localStorage`, ważna 180 dni. Bez dostępu do magazynu pozostaje tylko na stronie w pamięci. Zmiany pomiędzy kartami są synchronizowane. Wycofanie analityki blokuje tag przez `ga-disable-*`, usuwa dostępne cookies analityczne i przeładowuje dokument bez skryptu Google.
- Odsłona po zgodzie, jedna na zmianę ścieżki (także powrót/dalej), bez duplikatów po zmianie stanu React. Zmiany samego parametru lub kotwicy nie stanowią odsłony. Znane publiczne ścieżki są przesyłane, profile instruktorów i dynamiczne adresy grupujemy w bezpieczne kategorie bez nazwisk, surowych slugów, tytułów, query stringów i hashy. Nie przekazujemy surowego referrera ani zawartości formularza. To celowo ogranicza szczegółowość raportów wpisów bloga i atrybucję parametrów kampanii.
- `generate_lead` następuje w `LeadForm` po odpowiedzi sukcesu API (serwer potwierdza wysłanie wiadomości SMTP). Formularze popup, kontakt i kursy dzielą komponent. Strony podziękowania **nie** generują drugi raz zdarzenia.
- Zachowane nazwy `luzik_popup_view`, `luzik_popup_offer_select`, `luzik_popup_form_start` oraz `generate_lead`. Zdarzenia wysyła GA4, tylko przy zgodzie na analitykę. Nie mierzymy treści ani wartości pól formularza.
- `click_registration`, `click_phone`, `click_email`, `click_maps`, `click_social`, `view_pricing`: przechwytywanie kliknięć i wejść na cennik; nie przesyłamy href z telefonem/adresem e-mail.

## Test odbiorowy na produkcji

Otworzyć nowy profil/incognito, wyłączyć blokery na potrzeby testu, uruchomić Network (Preserve log), Application/Storage, Tag Assistant i GA4 DebugView. Nie nagrywać prawdziwych danych osobowych. Wszystkie testowe zgłoszenia uzgodnić z biurem.

| Scenariusz | Oczekiwany rezultat |
| --- | --- |
| Pierwsza wizyta bez wyboru | Baner; brak skryptu `gtag/js`, żądań `g/collect`, cookies `_ga` i osadzonych map. |
| Odrzucenie opcjonalnych | Brak tagu i pomiaru, działające formularze oraz linki. Ponowna wizyta bez ponownego banera. |
| Dostosuj → tylko analityka | `analytics_storage=granted`, wszystkie trzy reklamowe `denied`; jeden `page_view`. |
| Akceptuję wszystkie | Wszystkie cztery sygnały `granted`; mapy mogą być wyświetlone. Brak osobnych tagów reklamowych. |
| Odśwież / przejdź wstecz i dalej | Przyznana zgoda zachowana, dokładnie jedna odsłona dla każdego przejścia. |
| Cennik | `page_view` i `view_pricing`, każde raz w danym wejściu. |
| Telefon, mail, zapisy, mapy, social | Właściwe zdarzenie kliknięcia, bez numeru telefonu, adresu, linku lub innych danych osobowych w payloadzie. |
| Formularz błędny lub błąd serwera | Brak `generate_lead`. |
| Poprawny formularz kontaktowy, kursowy lub popup | Jeden `generate_lead` po sukcesie API; przejście na stronę podziękowania nie generuje drugiego zdarzenia. |
| Stopka → Ustawienia cookies → odbierz analitykę | Tag blokowany, przeładowanie bez tagu, cookies GA usunięte; dalsze przejścia bez pomiaru. |
| Mobilny i desktop | Przyciski akceptacji i odmowy równie widoczne, panel przewijalny, bez nakładania się z popupem zapisu. |

Po publikacji należy zebrać prawdziwe zrzuty z Tag Assistant (stany zgód), DebugView (zdarzenia) i raportu czasu rzeczywistego właściwego strumienia. Nie zastępować ich zrzutami testów jednostkowych — te potwierdzają tylko logikę kodu, nie odbiór zdarzeń przez Google.
