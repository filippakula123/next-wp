# Formularze Luzika na Hostingerze

Nowy WordPress przechowuje konfigurację formularzy **Contact Form** (5869) i **Zgłoszenie z popupu Luzik** (5871). Strona kontaktowa i podstrony ofert osadzają pierwszy formularz. Popup osadza drugi formularz, z wyborem spośród trzech ofert.

Aby uruchomić integrację, w nowym WordPressie muszą być aktywne WPForms i **Luzik — osadzanie WPForms**. Ten drugi moduł jest w osobnej paczce przeznaczonej do instalacji w kokpicie WordPressa. ZIP aplikacji Next.js wgraj do aplikacji Node.js na Hostingerze. Zachowaj istniejące zmienne środowiskowe WordPressa i ustaw faktyczny adres frontendu w `NEXT_PUBLIC_SITE_URL`.

## Konfiguracja na docelowych domenach

Po uruchomieniu WordPressa na `cms.luzikkielce.pl` ustaw w aplikacji Next.js `WORDPRESS_URL=https://cms.luzikkielce.pl`, `WORDPRESS_HOSTNAME=cms.luzikkielce.pl`, `NEXT_PUBLIC_SITE_URL=https://luzikkielce.pl`, `SITE_INDEXABLE=true` i `BLOG_INDEXABLE=true`. Zbuduj aplikację ponownie, żeby nowe adresy pojawiły się w metadanych i formularzach. Na adresie testowym zachowaj `SITE_INDEXABLE=false`. Po przełączeniu publicznej domeny sprawdź `/robots.txt`, `/sitemap.xml` i oba formularze.

## Gdzie trafiają zgłoszenia

Dane trafiają bezpośrednio do WordPressa. WPForms wysyła powiadomienia na adres wskazany w **Ustawienia → Powiadomienia** każdego formularza. W WPForms Lite odbiorca odczytuje zgłoszenia w poczcie. Podczas testu oba formularze mają odbiorcę testowego. Po potwierdzeniu doręczenia ustaw **autoluzik@wp.pl** w obu formularzach i sprawdź folder Odebrane w docelowej skrzynce. Transport poczty jest ustawiany osobno w WP Mail SMTP.

## Pomiar popupu

Popup otwiera się po 6 sekundach na stronie i po 9 sekundach we wpisie blogowym. Domyślnie pojawia się raz na adres w obrębie karty. Po przyjęciu zgłoszenia przez WPForms strona wyświetla odpowiednie podziękowanie. Potwierdzenie w formularzu dotyczy przyjęcia zgłoszenia. Doręczenie powiadomienia sprawdza się w skrzynce.

Zdarzenia do Google Tag Managera to `luzik_popup_view`, `luzik_popup_offer_select`, `luzik_popup_form_start` i `generate_lead`. Po potwierdzeniu kontenera ustaw `NEXT_PUBLIC_GTM_ID` i przebuduj aplikację. W GTM podłącz potwierdzony strumień GA4, ustaw zgody i reguły zdarzeń z warunkiem `form_id = luzik_popup`. Sprawdź w DebugView, czy pojedyncze zgłoszenie daje jedno zdarzenie `generate_lead` i czy odświeżenie podziękowania pozostawia wynik bez zmian.
