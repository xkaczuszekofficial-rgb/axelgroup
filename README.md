# AxelGroup na GitHub Pages

1. Wrzuć wszystkie pliki do głównego folderu repozytorium i włącz Pages (Settings -> Pages).
2. Na supabase.com utwórz darmowy projekt. W SQL Editor wklej `supabase.sql` i kliknij Run.
3. Na discord.com/developers/applications utwórz aplikację. W Supabase wejdź w Authentication -> Sign In / Providers -> Discord, włącz i wklej Client ID oraz Client Secret.
4. Skopiuj z tego ekranu Callback URL i dodaj go w Discordzie w OAuth2 -> Redirects.
5. W Supabase w Authentication -> URL Configuration ustaw Site URL i Redirect URL na adres strony, np. https://nick.github.io/repo/
6. W `config.js` wpisz adres projektu i klucz anon.
7. Zaloguj się na stronie, potem w Supabase w Authentication -> Users skopiuj swój UID i uruchom w SQL Editor:
   insert into public.admins (id) values ('TWOJ-UID');

Client Secret wpisuj tylko w Supabase, nigdy do repozytorium.
