# Formularze i skrzynka Luzika

Formularz kontaktowy, formularze na stronach kursów i popup wysyłają zgłoszenia przez `POST /api/lead` w aplikacji Next.js. WordPress nadal dostarcza treści i wpisy na blogu.

1. W hPanel otwórz ustawienia aplikacji `luzikkielce.pl` i przejdź do **Zmienne środowiskowe**. Ustaw `LUZIK_SMTP_PASSWORD` na aktualne hasło skrzynki `biuro@luzikkielce.pl`. Hasło wpisz tylko w panelu. Po zmianie hasła skrzynki zaktualizuj tę samą zmienną.
2. Wdróż ponownie aplikację. Backend łączy się z `smtp.hostinger.com` na porcie 465 przez TLS. Jeśli połączenie zostanie przerwane przed rozpoczęciem wysyłki, backend może użyć portu 587 z obowiązkowym STARTTLS. Logowanie, nadawca i odbiorca to `biuro@luzikkielce.pl`. Kliknięcie **Odpowiedz** w wiadomości wybiera adres podany w formularzu.
3. Wyślij oznaczone testy z popupu i strony kontaktowej. Sprawdź oba w poczcie internetowej Hostinger, również w Spamie.
4. Aby przekazywać wiadomości na dodatkowy adres, w części **E-maile → luzikkielce.pl → Spedytorzy** utwórz regułę dla skrzynki `biuro`. Pozostaw włączone zapisywanie kopii w skrzynce źródłowej i potwierdź link na skrzynce docelowej. [Instrukcja Hostingera](https://www.hostinger.com/support/1583221-how-to-set-up-a-forwarder-for-hostinger-email/).

Formularze potwierdzają wysyłkę po przyjęciu wiadomości przez SMTP. Serwer odrzuca zbyt duże zgłoszenia, żądania z innych stron i nadmiarowe próby. Limit działa w pamięci procesu Next.js. Treść zgłoszeń trafia do poczty i nie jest zapisywana w aplikacji ani wysyłana w zdarzeniach analitycznych.
