# Admin guide

Only edit the **Sermons**, **Events**, and **Announcements** tabs in the church Google Sheet. Do not put personal phone numbers, birthdays, attendance numbers, private notices, giving details, or secrets in the Sheet.

For a sermon, add date (`YYYY-MM-DD`), title, speaker, series, scripture, a valid YouTube URL, description, and set `published` to `TRUE`. For an event, use `YYYY-MM-DD HH:mm` for start/end and set `published` to `TRUE`. Set it to `FALSE` to remove an item on the next rebuild. Protect headers/config tabs and use checkbox validation for published values.

Publishing a Sheet does not instantly update the website; trigger the deploy hook from the Sheet’s `Site > Rebuild now` menu once configured. Changes normally appear in a few minutes. TODO(owner): add Apps Script deploy-hook setup and screenshots after hosting is selected.
