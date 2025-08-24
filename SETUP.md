# AI Educational Workshop Planner - Setup Guide

Αυτή η εφαρμογή τώρα υποστηρίζει πλήρη authentication και chat history persistence μέσω Supabase!

## 🚀 Τι Έχει Προστεθεί

### ✅ Authentication System
- Signup/Login forms στη landing page
- Protected routes για workshop planner και advisor chat  
- User session management
- Logout functionality

### ✅ Chat History
- Αποθήκευση όλων των συνομιλιών στη βάση δεδομένων
- Chat history sidebar με αναζήτηση
- Session management (rename, delete, archive)
- Auto-generated session titles

### ✅ Database Integration
- Supabase integration
- Row Level Security (RLS) policies
- Chat sessions και messages tables
- Workshop plans storage (έτοιμο για μελλοντική χρήση)

## 📋 Οδηγίες Εγκατάστασης

### Βήμα 1: Δημιουργία Supabase Project

1. Πηγαίνετε στο https://supabase.com και δημιουργήστε λογαριασμό
2. Κάντε κλικ "New Project"
3. Επιλέξτε organization και δώστε όνομα στο project
4. Επιλέξτε region (προτείνεται Europe West για Ελλάδα)
5. Δημιουργήστε κωδικό για τη βάση δεδομένων

### Βήμα 2: Ρύθμιση Database

1. Στο Supabase dashboard, πηγαίνετε στο **SQL Editor**
2. Δημιουργήστε νέο query
3. Αντιγράψτε και εκτελέστε το περιεχόμενο του αρχείου `database/schema.sql`
4. Πατήστε **RUN** για να εκτελεστεί το schema

### Βήμα 3: Environment Variables

1. Στο Supabase dashboard, πηγαίνετε στο **Settings** → **API**
2. Αντιγράψτε τα παρακάτω:
   - Project URL
   - Anon/Public key

3. Δημιουργήστε αρχείο `.env` στον root φάκελο του project:

```env
# Supabase Configuration
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

# Google Gemini AI (το υπάρχον key σας)
VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

### Βήμα 4: Εκτέλεση Εφαρμογής

```bash
npm run dev
```

Η εφαρμογή θα τρέχει στο http://localhost:5174

## 🎯 Πώς Λειτουργεί

### Για Νέους Χρήστες
1. Επισκεφθείτε τη landing page
2. Κάντε κλικ "Εγγραφή" στο header
3. Συμπληρώστε email/password
4. Επιβεβαιώστε το email σας
5. Συνδεθείτε και αρχίστε να χρησιμοποιείτε την πλατφόρμα

### Chat History Features
1. **Αυτόματη Αποθήκευση**: Όλες οι συνομιλίες αποθηκεύονται αυτόματα
2. **Session Management**: Rename, delete, ή archive συνομιλίες  
3. **Αναζήτηση**: Βρείτε παλιές συνομιλίες γρήγορα
4. **Auto-Titles**: Τα session titles δημιουργούνται αυτόματα από το πρώτο μήνυμα

### UI/UX Updates
- Responsive chat history sidebar
- Improved navigation με authentication state
- Protected routes με fallback στη landing page
- User profile display στο sidebar

## 🛠 Technical Details

### Database Schema
- `chat_sessions`: Οργάνωση συνομιλιών
- `chat_messages`: Αποθήκευση μηνυμάτων (JSONB format)  
- `workshop_plans`: Για μελλοντική αποθήκευση workshops
- RLS policies για data security

### Architecture
- **Frontend**: React + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **AI**: Google Gemini API
- **Styling**: Tailwind CSS

## 📱 Browser Support

Υποστηρίζει όλους τους σύγχρονους browsers που υποστηρίζουν:
- ES6+ modules
- CSS Grid & Flexbox
- Local Storage
- Fetch API

## 🚨 Troubleshooting

### "Missing Supabase environment variables"
- Βεβαιωθείτε ότι το αρχείο `.env` υπάρχει στον root
- Ελέγξτε ότι οι μεταβλητές αρχίζουν με `VITE_`
- Restart το dev server μετά από αλλαγές στο `.env`

### "Failed to fetch chat sessions"
- Ελέγξτε τη σύνδεση στο internet
- Βεβαιωθείτε ότι το Supabase project είναι ενεργό
- Ελέγξτε ότι εκτελέστηκε σωστά το database schema

### Authentication Issues
- Ελέγξτε τα email settings στο Supabase
- Βεβαιωθείτε ότι το email confirmation είναι enabled
- Δοκιμάστε password reset αν χρειάζεται

## 🎉 Επόμενα Βήματα

Η πλατφόρμα είναι τώρα πλήρως λειτουργική με:
- ✅ Complete authentication system
- ✅ Persistent chat history  
- ✅ User session management
- ✅ Database integration
- ✅ Responsive UI

Μπορείτε τώρα να την χρησιμοποιείτε για να δημιουργείτε εκπαιδευτικά workshops και να διατηρείτε το ιστορικό των συνομιλιών σας με τον AI σύμβουλο!

## 📞 Support

Για τεχνική υποστήριξη ή ερωτήσεις, ελέγξτε:
- Supabase documentation: https://supabase.com/docs
- Vite documentation: https://vitejs.dev/guide/
- Τα error logs στο browser console