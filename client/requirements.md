## Packages
framer-motion | Smooth animations for UI transitions
react-qr-code | Generating QR codes for events
date-fns | Date formatting for schedules
clsx | Class name utility
tailwind-merge | Class name merging

## Notes
- Tailwind Config needs to extend fonts: "Outfit" for display, "Inter" for body
- Role management: Since 'role' column might be missing in base auth schema, we'll handle role selection via client-side state/localStorage for this MVP to ensure immediate functionality
- QR Scanning: Using a manual "Simulate Scan" approach for reliability in web environment without HTTPS/Camera permissions issues
