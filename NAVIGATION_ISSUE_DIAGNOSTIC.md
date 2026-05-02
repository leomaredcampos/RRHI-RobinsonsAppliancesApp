# NAVIGATION ISSUE - DIAGNOSTIC GUIDE

## PROBLEMA:
Bumabalik sa BodyForm.js / LeftLowerFrame.js kahit nasa ibang module ka na (Registration, Upload PIA, etc.)

---

## POSSIBLE CAUSES:

### 1. **Error sa Module Component**
- May error sa Registration Form o Upload PIA module
- Nag-trigger ng error boundary
- Automatic redirect to dashboard

**CHECK:**
- Open browser console (F12)
- Tingnan kung may RED errors
- Check kung may "Uncaught Error" o "TypeError"

### 2. **useEffect Dependency Issue**
- May useEffect sa MainDashboardLayout na nag-reset ng currentPage
- Nag-trigger ng re-render

**CHECK:**
```javascript
// Sa MainDashboardLayout.js, tingnan kung may ganito:
useEffect(() => {
  // Kung may condition na nag-set ng currentPage to "dashboard"
  if (someCondition) {
    setCurrentPage("dashboard"); // ❌ ITO ANG PROBLEMA
  }
}, [dependencies]);
```

### 3. **State Management Issue**
- Nawawala yung currentPage state
- Nag-reset to default value ("dashboard")

**CHECK:**
- Tingnan kung may localStorage.clear() o sessionStorage.clear()
- Check kung may parent component na nag-unmount

### 4. **Router Issue**
- May automatic redirect sa router
- May route guard na nag-redirect

**CHECK:**
- Tingnan yung pages/_app.js o app.js
- Check kung may useRouter() na may redirect logic

### 5. **API Error / Network Issue**
- Failed API call
- Nag-trigger ng error handler na nag-redirect

**CHECK:**
- Network tab sa browser (F12 > Network)
- Tingnan kung may failed requests (RED)
- Check response status codes

---

## DEBUGGING STEPS:

### Step 1: Check Console Errors
```
1. Open browser (Chrome/Edge)
2. Press F12
3. Go to Console tab
4. Look for RED errors
5. Copy error message
```

### Step 2: Check Network Requests
```
1. F12 > Network tab
2. Click "Clear" button
3. Try to navigate to Registration/Upload
4. Watch for failed requests (RED)
5. Click failed request to see details
```

### Step 3: Add Debug Logs
Sa MainDashboardLayout.js, add this:

```javascript
useEffect(() => {
  console.log("🔍 CURRENT PAGE CHANGED:", currentPage);
  console.log("📍 Stack trace:", new Error().stack);
}, [currentPage]);
```

### Step 4: Check Component Lifecycle
```javascript
// Sa Registration Form component
useEffect(() => {
  console.log("✅ Registration Form MOUNTED");
  
  return () => {
    console.log("❌ Registration Form UNMOUNTED");
  };
}, []);
```

---

## COMMON FIXES:

### Fix 1: Prevent Auto-Redirect on Error
```javascript
// Sa MainDashboardLayout.js
const [hasError, setHasError] = useState(false);

useEffect(() => {
  // DON'T auto-redirect on error
  // Let user see the error
}, []);
```

### Fix 2: Add Error Boundary
```javascript
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    console.error("❌ Error caught:", error, errorInfo);
    // DON'T redirect, just show error
  }
  
  render() {
    if (this.state.hasError) {
      return <div>Something went wrong. <button onClick={reload}>Reload</button></div>;
    }
    return this.props.children;
  }
}
```

### Fix 3: Persist Current Page
```javascript
// Save to localStorage
useEffect(() => {
  localStorage.setItem("currentPage", currentPage);
}, [currentPage]);

// Restore on mount
useEffect(() => {
  const saved = localStorage.getItem("currentPage");
  if (saved && saved !== "dashboard") {
    setCurrentPage(saved);
  }
}, []);
```

### Fix 4: Prevent Unmount
```javascript
// Make sure parent component doesn't unmount
// Check if there's conditional rendering like:
{someCondition && <MainDashboardLayout />}  // ❌ BAD

// Should be:
<MainDashboardLayout />  // ✅ GOOD
```

---

## IMMEDIATE ACTION:

**BOSS, GAWIN MO TO:**

1. **Open Registration Form**
2. **Press F12** (open console)
3. **Try to do something** (fill form, click button)
4. **Watch console** - may error ba?
5. **Copy error message** and send to me

**O KAYA:**

1. **Open Network tab** (F12 > Network)
2. **Try to navigate** to Registration
3. **Check if may RED requests**
4. **Click RED request** and screenshot
5. **Send screenshot** to me

---

## TEMPORARY WORKAROUND:

Kung gusto mo muna mag-work, gawin mo to:

```javascript
// Sa MainDashboardLayout.js
const [currentPage, setCurrentPage] = useState(() => {
  // Get from URL or localStorage
  return localStorage.getItem("currentPage") || "dashboard";
});

// Prevent auto-reset
useEffect(() => {
  // Comment out any code that sets currentPage to "dashboard"
  // unless explicitly clicked
}, []);
```

---

## FILES TO CHECK:

1. `MainDashboardLayout.js` - Main navigation logic
2. `registrationform.js` - Registration module
3. `BodyForm.js` - Dashboard body
4. `LeftLowerFrame.js` - Sidebar
5. Browser Console - Errors
6. Network Tab - Failed requests

---

END OF DIAGNOSTIC GUIDE
