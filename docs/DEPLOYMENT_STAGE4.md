# BookConnect — хостинг и вход за Етап 4
**Дата:** 14.12.2026

- Основно хранилище: https://github.com/boris2010-d/BookConnect
- GitHub Pages: https://boris2010-d.github.io/BookConnect/
- Netlify: в GitHub е потвърден Netlify deployment за `netlify/bookconnect1/deploy-preview`; примерен адрес за Pull Request #19: https://deploy-preview-19--bookconnect1.netlify.app/
- Проверявайте точния production Netlify URL в Netlify dashboard → Projects → BookConnect → Domains. Не предполагайте адреса само от името.
- Административен екран: `/librarian.html`. Само потребител с `app_metadata.role=admin` вижда управлението.
- Supabase миграцията `stage4_admin_book_inventory_reservations_20261214` е приложена успешно.
- **Важна стъпка:** административният училищен акаунт трябва да потвърди имейла си чрез Supabase Auth, ако още не е потвърден, и да влезе отново за обновен токен.
- Никога не качвайте пароли или service role ключове в GitHub. Предайте данните за тестовите профили само на учителя.
- За финално предаване са нужни ръчни тестове и истинско видео до 3 минути.
