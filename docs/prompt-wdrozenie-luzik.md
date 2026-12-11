# Prompt dla Codexa do dokończenia wdrożenia Luzika

Otwórz repozytorium `next-wp` w Codexie. Załącz nowe zdjęcie instruktora, wpisz swoje adresy testowe w miejsce znaczników i wklej poniższy prompt.

```text
Dokończ przygotowanie strony Szkoły Jazdy Luzik do publikacji. Pracuj w repozytorium https://github.com/filippakula123/next-wp. Sprawdź lokalne zmiany i pobierz najnowszy main przez git pull --ff-only. Commit 875406d powinien być w historii. Zawiera poprawki SEO, przekierowania i właściwy adres biura przy ul. Warszawskiej 6 w Kielcach.

Stan z 11 grudnia 2026:
- Testowy frontend Next.js działa na https://mediumslateblue-porpoise-987005.hostingersite.com.
- WordPress z WPForms działa na https://darkred-anteater-756144.hostingersite.com.
- Publiczne luzikkielce.pl nadal pokazuje starą stronę.
- Na testowym Hostingerze działa paczka luzik-hostinger-przedostatnia-warszawska-6-2026-12-11.zip. Podgląd ma noindex, a mapa przy ostatniej kontroli zawierała 81 adresów, w tym 50 wpisów bloga.

1. Dokończ doręczanie formularzy. Przetestuj formularz kontaktowy WPForms 5869 i popup 5871 z faktycznej strony. Możesz wysłać wyraźnie oznaczone zgłoszenia testowe na [GMAIL_TESTOWY_1] oraz [GMAIL_TESTOWY_2]. Sprawdź Odebrane i Spam. Starsze testy na drugim Gmailu trafiały do Spamu, co akceptuję. W ostatnich testach oba formularze przyjmowały zgłoszenia i pokazywały podziękowania, ale nowe powiadomienia nie dotarły do żadnej skrzynki. WordPress używał domyślnej poczty PHP. Sam komunikat „Dziękujemy” nie potwierdza doręczenia. Jeśli trzeba podłączyć uwierzytelnioną wysyłkę, wskaż mi dokładny krok w WP Mail SMTP i pozwól mi samodzielnie wpisać dane lub zatwierdzić dostęp. Po potwierdzeniu doręczenia z obu formularzy ustaw i sprawdź zapis adresu autoluzik@wp.pl jako ich odbiorcy.

2. Podmień zdjęcie wskazanego instruktora na załączone. Jeśli z załącznika nie wynika, czyje to zdjęcie, zapytaj mnie tylko o nazwisko. Sprawdź, czy właściwy portret wyświetla się na liście instruktorów i w profilu tej osoby.

3. Zbuduj finalną paczkę skryptem scripts/package-hostinger.ps1. Uruchom testy i build, wgraj ZIP do tymczasowej aplikacji Next.js na Hostingerze i zweryfikuj nowe zdjęcie, formularze i SEO na podglądzie. Sprawdź, czy mapa zawiera wszystkie opublikowane wpisy z CMS-a oraz czy stare adresy kursów, Bazy Wiedzy i mapy nadal przekierowują kodem 308.

4. Dopiero po pozytywnych testach przełącz domeny. Najpierw podepnij cms.luzikkielce.pl do nowego WordPressa i sprawdź HTTPS, REST API, media i oba formularze. Następnie ustaw w Next.js WORDPRESS_URL=https://cms.luzikkielce.pl, WORDPRESS_HOSTNAME=cms.luzikkielce.pl, NEXT_PUBLIC_SITE_URL=https://luzikkielce.pl, SITE_INDEXABLE=true i BLOG_INDEXABLE=true. Przebuduj aplikację i podepnij luzikkielce.pl do nowego frontendu. Zachowaj istniejące rekordy pocztowe. Po przełączeniu sprawdź publiczne HTTPS, canonicale, robots.txt, sitemap.xml, przekierowania i działanie formularzy. CMS powinien pozostać poza indeksem, a publiczny frontend dostępny do indeksowania.

Jeśli doręczenie nadal nie działa albo nie da się zweryfikować nowego CMS-a, wstrzymaj przełączenie domeny publicznej, dokończ pozostałe prace i podaj mi konkretny problem oraz krok, który wymaga mojego udziału.
```
