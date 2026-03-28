# App Folder

This folder should contain your compiled application executable.

## 📁 Required File

Place your Windows executable here:

```
app/
└── Study Guardian 1.0.0.exe
```

## 🔄 How to Add Your App

1. Build your Electron app:
   ```bash
   npm run dist
   # or
   npm run build:win
   ```

2. Copy the generated `.exe` file from the `dist/` folder:
   ```
   study-guardian/dist/Study Guardian 1.0.0.exe
   ```

3. Paste it here in `website/app/`

4. The download link in `index.html` will work automatically.

## 📝 Note

- File name must be exactly: `Study Guardian 1.0.0.exe`
- If your file has a different name, update the `href` in `index.html` (line 391)
- Keep the space in the filename or update the link accordingly

## 🔗 Download Path

The download button links to: `../app/Study Guardian 1.0.0.exe`

This relative path works when:
- `website/index.html` is served from your web root
- `app/Study Guardian 1.0.0.exe` is at the same level as `website/`

Structure should be:
```
your-web-server/
├── website/
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── ...
└── app/
    └── Study Guardian 1.0.0.exe
```
