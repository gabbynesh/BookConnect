# BookConnect — модел на текущия предложен SQL
```mermaid
erDiagram
 AUTH_USERS ||--o| PROFILES : owns
 PROFILES ||--o{ RESERVATIONS : creates
 BOOKS ||--o{ RESERVATIONS : references
 PROFILES {
 uuid id PK,FK
 text display_name
 }
 BOOKS {
 bigint id PK
 text title
 text author
 text genre
 boolean available
 }
 RESERVATIONS {
 bigint id PK
 uuid user_id FK
 bigint book_id FK
 timestamptz created_at
 text status
 }
```
Ролята admin се задава само от доверен администратор в auth.users app_metadata. Заемането и връщането са статуси на резервацията; един активен запис на книга. [Първоначалният шесттабличен модел](ER_DIAGRAM_STAGE2.md) е запазен; физически екземпляри и отделна таблица за заемания остават за съгласуване с реалната база. Диаграмата не е експорт от Supabase.
