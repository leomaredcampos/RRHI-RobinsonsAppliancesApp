# UPDATE FUNCTION FIX - SUMMARY DOCUMENTATION

## Date: 2024
## Fixed By: Amazon Q Developer
## Issue: Update User Permissions hindi nag-update ng lahat ng fields

---

## PROBLEMA (BEFORE):

Yung `/update-user-permissions` endpoint ay nag-update lang ng:
- ✗ `accessx` field lang (apps as comma-separated string)
- ✗ Hindi nag-update ng User Code
- ✗ Hindi nag-update ng Department
- ✗ Hindi nag-handle ng Store changes (add/remove stores)

---

## SOLUSYON (AFTER):

### Backend Changes: `backend/routes/registration.routes.js`

#### 1. Updated Request Body Parameters
```javascript
// BEFORE:
let { userEmail, storeCodes = [], apps = [], writerEmail } = req.body;

// AFTER:
let { userCode, userEmail, department, storeCodes = [], apps = [], writerEmail } = req.body;
```

#### 2. Added Validation for New Fields
```javascript
if (userCode && typeof userCode !== 'string') {
  return res.status(400).json({ success: false, message: 'Invalid userCode parameter' });
}
if (department && typeof department !== 'string') {
  return res.status(400).json({ success: false, message: 'Invalid department parameter' });
}
```

#### 3. Enhanced Permission Check
```javascript
// Check BOTH old department AND new department
if (writerEmail) {
  const controlledDepts = await getControlledDepartments(writerEmail);
  
  // Check old department
  if (!controlledDepts.includes(targetDepartment)) {
    return res.status(403).json({ ... });
  }
  
  // Check new department (kung iba sa old)
  if (department !== targetDepartment && !controlledDepts.includes(department)) {
    return res.status(403).json({ ... });
  }
}
```

#### 4. Store Management Logic (DELETE, UPDATE, INSERT)

**A. Get Existing Stores:**
```javascript
const existingStoresQuery = `
  SELECT "ID", "StoreCode"
  FROM accesstbl
  WHERE LOWER("EmailAddress") = LOWER($1)
  AND "userstatus" = 'Active'
`;
const existingStoresResult = await client.query(existingStoresQuery, [userEmail]);
```

**B. Identify Changes:**
```javascript
const existingStoreCodes = existingStores.map(s => s.StoreCode);
const storesToDelete = existingStores.filter(s => !storeCodes.includes(s.StoreCode));
const storesToAdd = storeCodes.filter(sc => !existingStoreCodes.includes(sc));
const storesToUpdate = existingStores.filter(s => storeCodes.includes(s.StoreCode));
```

**C. Delete Removed Stores:**
```javascript
for (const store of storesToDelete) {
  const deleteQuery = `
    UPDATE accesstbl
    SET "userstatus" = 'Inactive'
    WHERE "ID" = $1
  `;
  await client.query(deleteQuery, [store.ID]);
}
```

**D. Update Existing Stores:**
```javascript
for (const store of storesToUpdate) {
  const updateQuery = `
    UPDATE accesstbl 
    SET 
      "UserAccount" = $1,
      "username" = $1,
      "deptx" = $2,
      "groupx" = $2,
      "accessx" = $3,
      "dateregistered" = NOW(),
      "addby" = 'Update',
      "registraremail" = $4,
      "writermade" = 'Update'
    WHERE "ID" = $5
  `;
  
  await client.query(updateQuery, [
    userCode,
    department,
    accessString,
    writerEmail || userEmail,
    store.ID
  ]);
}
```

**E. Insert New Stores:**
```javascript
for (const storeCode of storesToAdd) {
  // Get store description
  const storeQuery = `
    SELECT "StoreDescription" 
    FROM accesstbl 
    WHERE "StoreCode" = $1 
    LIMIT 1
  `;
  
  const storeResult = await client.query(storeQuery, [storeCode]);
  const storeDescription = storeResult.rows[0]?.StoreDescription || storeCode;
  
  // Insert new store record
  const insertQuery = `
    INSERT INTO accesstbl (
      "StoreCode", "StoreDescription", "UserAccount", "EmailAddress",
      "username", "deptx", "status", "userstatus", "dateregistered",
      "addby", "registraremail", "accessx", "groupx", "companyx",
      "usertype", "vendorstatus", "regionx", "bu", "otherdetail",
      "contactno", "access1", "access2", "access3", "access4",
      "itmail", "omemail", "omcode", "positionx", "writermade"
    ) VALUES (
      $1, $2, $3, $4, $5, $6, 'Active', 'Active', NOW(),
      $7, $8, $9, $10, 'Robinsons', 'User', 'Active',
      '', '', '', '', '', '', '', '',
      '', '', '', '', 'Update'
    )
  `;
  
  await client.query(insertQuery, [
    storeCode,
    storeDescription,
    userCode,
    userEmail,
    userCode,
    department,
    'Update',
    writerEmail || userEmail,
    accessString,
    department
  ]);
}
```

#### 5. Update grouptbl (EXISTING CODE - NO CHANGES)
```javascript
// This function already handles Yes/No for all apps correctly
await updateGrouptbl(client, userEmail, apps);
```

#### 6. Updated Audit Trail
```javascript
const insertRegQuery = `
  INSERT INTO registrationtbl (
    "deptx", "storecode", "appx", "writeremail", "writemade", "datemade", "usercode"
  ) VALUES ($1, $2, $3, $4, $5, NOW(), $6)
  RETURNING "id"
`;

await client.query(insertRegQuery, [
  department,                    // NEW department (not old)
  storeCodes.join(', '),
  accessString,
  writerEmail || userEmail,
  'Update',                      // Changed from 'Insertion'
  userCode
]);
```

---

### Frontend Changes: `frontend/src/components/modules/Dashboard/registrationform.js`

#### Updated handleSubmit Function
```javascript
// BEFORE:
let userData = {
  userEmail: formData.userEmail,
  storeCodes: formData.storeCodes,
  apps: formData.apps,
  writerEmail
};

// AFTER:
let userData = {
  userCode: formData.userCode,        // ADDED
  userEmail: formData.userEmail,
  department: formData.department,    // ADDED
  storeCodes: formData.storeCodes,
  apps: formData.apps,
  writerEmail
};
```

---

## DATABASE TABLES AFFECTED:

### 1. accesstbl
**Updated Fields:**
- `UserAccount` - User Code
- `username` - User Code (same value)
- `deptx` - Department
- `groupx` - Department (same value)
- `accessx` - Apps (comma-separated)
- `dateregistered` - Timestamp
- `addby` - 'Update'
- `registraremail` - Writer email
- `writermade` - 'Update'
- `userstatus` - 'Inactive' (for deleted stores)

**Operations:**
- UPDATE existing store records
- INSERT new store records
- UPDATE (set Inactive) removed store records

### 2. grouptbl
**Updated Fields:**
- All app columns (e.g., "piareg", "piasales", etc.)
- Set to "Yes" for selected apps
- Set to "No" for unselected apps

**Bridge Table:** `apptbl`
- `buttonname` (frontend display) → `appname` (grouptbl column)

### 3. registrationtbl
**Inserted Fields:**
- `deptx` - Department
- `storecode` - Store codes (comma-separated)
- `appx` - Apps (comma-separated)
- `writeremail` - Writer email
- `writemade` - 'Update'
- `datemade` - Timestamp
- `usercode` - User Code

---

## HOW IT WORKS NOW:

### User Flow:
1. User enters email and clicks **"Verify"**
2. System loads existing data (User Code, Department, Stores, Apps)
3. User modifies any field:
   - Change User Code
   - Change Department
   - Add/Remove Stores
   - Add/Remove Apps
4. User clicks **"Update User Permissions"**
5. System updates ALL fields in database

### Backend Processing:
1. ✅ Validate all input fields
2. ✅ Check permissions (old and new department)
3. ✅ Begin transaction
4. ✅ Identify store changes (delete, update, add)
5. ✅ Delete removed stores (set Inactive)
6. ✅ Update existing stores with new data
7. ✅ Insert new stores
8. ✅ Update grouptbl (Yes/No for apps)
9. ✅ Insert audit trail
10. ✅ Commit transaction

---

## TESTING CHECKLIST:

### Test Case 1: Update User Code
- [ ] Verify existing user
- [ ] Change User Code
- [ ] Click Update
- [ ] Check accesstbl.UserAccount updated
- [ ] Check accesstbl.username updated

### Test Case 2: Update Department
- [ ] Verify existing user
- [ ] Change Department
- [ ] Click Update
- [ ] Check accesstbl.deptx updated
- [ ] Check accesstbl.groupx updated
- [ ] Check permission validation works

### Test Case 3: Add New Store
- [ ] Verify existing user
- [ ] Add new store to selection
- [ ] Click Update
- [ ] Check new record inserted in accesstbl
- [ ] Check all fields populated correctly

### Test Case 4: Remove Store
- [ ] Verify existing user
- [ ] Remove store from selection
- [ ] Click Update
- [ ] Check accesstbl.userstatus = 'Inactive' for removed store

### Test Case 5: Update Apps
- [ ] Verify existing user
- [ ] Add/Remove apps
- [ ] Click Update
- [ ] Check accesstbl.accessx updated (comma-separated)
- [ ] Check grouptbl columns (Yes/No)

### Test Case 6: Update All Fields
- [ ] Verify existing user
- [ ] Change User Code, Department, Stores, Apps
- [ ] Click Update
- [ ] Check ALL fields updated correctly

---

## FILES MODIFIED:

1. **Backend:**
   - `c:\Users\Leomared.Campos\Desktop\rrhiapp\backend\routes\registration.routes.js`
   - Lines: ~1031-1150 (update-user-permissions endpoint)

2. **Frontend:**
   - `c:\Users\Leomared.Campos\Desktop\rrhiapp\frontend\src\components\modules\Dashboard\registrationform.js`
   - Lines: ~1050+ (handleSubmit function)

---

## NOTES:

- ✅ Existing `updateGrouptbl()` function NOT modified (already working correctly)
- ✅ Uses `apptbl` as bridge table (buttonname → appname)
- ✅ Transaction-based (BEGIN/COMMIT/ROLLBACK)
- ✅ Permission checking for both old and new department
- ✅ Audit trail in registrationtbl
- ✅ Soft delete for stores (userstatus = 'Inactive')

---

## BACKUP REMINDER:

✅ Backup created before changes
✅ Test on development environment first
✅ Verify all test cases before production deployment

---

END OF DOCUMENTATION
