# Folder and Note Integration

## Changes made

- The dashboard loads the signed-in user's notes and folders from the existing API.
- Creating and editing folders now calls the existing folder endpoints and updates the Redux state after a successful response.
- The note modal lets you choose a folder or save a note as uncategorized.
- Creating and editing notes sends the selected `folderId` to the existing note API.
- Folder deletion calls the existing API and updates the UI after a successful response.
- No backend files were changed as part of this integration.

## Known issue

The existing folder deletion controller references `noteModel` without importing or defining it. The delete request can therefore fail on the backend. Fixing this requires a backend change.

## Files updated

- `frontend/src/components/Dashboard.jsx`
- `frontend/src/components/NoteModal.jsx`

