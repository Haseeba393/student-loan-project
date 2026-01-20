# Setup Guide - GCUF Student Loan Program

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
```

### 2. Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE gcuf_student_loan;
```

2. Run schema:
```bash
mysql -u root -p gcuf_student_loan < database/schema.sql
```

3. Create `.env` file in `backend/`:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=gcuf_student_loan
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

4. Create default users with hashed passwords:
```bash
cd backend
npm run setup-users
cd ..
```

This creates:
- **Admin**: `admin@gcuf.edu.pk` / `admin123`
- **Test Student**: `test.student@gcuf.edu.pk` / `test123`

### 3. Start Backend

```bash
cd backend
npm run dev
```

Backend runs on `http://localhost:5000`

### 4. Frontend Setup

```bash
# In project root
npm install
```

### 5. Start Frontend

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## Testing the Application

1. Open `http://localhost:5173` in your browser
2. **Test Student Login:**
   - Click "Login"
   - Email: `test.student@gcuf.edu.pk`
   - Password: `test123`
3. **Test Admin Login:**
   - Click "Admin" button
   - Email: `admin@gcuf.edu.pk`
   - Password: `admin123`

## API Integration Status

✅ **Completed:**
- Authentication (login, signup)
- Contact form submission
- API service layer created
- Backend routes and controllers ready

⚠️ **Needs Update (Dashboard Components):**
The following components still use mock data and should be updated to use the API:

### Student Dashboard Components:
- `src/components/dashboard/LoanApplications.tsx` - Update to use `api.getMyApplications()`, `api.createLoanApplication()`, `api.getApplicationById()`
- `src/components/dashboard/Transactions.tsx` - Update to use `api.getMyTransactions()`, `api.getTransactionById()`
- `src/components/dashboard/Profile.tsx` - Update to use `api.getProfile()`, `api.updateProfile()`

### Admin Dashboard Components:
- `src/components/admin/Dashboard.tsx` - Update to use `api.getAdminDashboard()`
- `src/components/admin/Users.tsx` - Update to use `api.getAllUsers()`, `api.getUserById()`, `api.updateUser()`
- `src/components/admin/LoanApplications.tsx` - Update to use `api.getAllApplications()`, `api.approveApplication()`, `api.rejectApplication()`
- `src/components/admin/Transactions.tsx` - Update to use `api.getAllTransactions()`, `api.createTransaction()`
- `src/components/admin/Queries.tsx` - Update to use `api.getAllQueries()`, `api.getQueryById()`, `api.replyToQuery()`

### Example Update Pattern:

**Before (Mock Data):**
```typescript
const [applications, setApplications] = useState([...mockData]);
```

**After (API Integration):**
```typescript
const [applications, setApplications] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await api.getMyApplications();
      if (response.success && response.data) {
        setApplications(response.data);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };
  
  fetchApplications();
}, []);
```

## Troubleshooting

### Database Connection Issues
- Check MySQL is running: `mysql -u root -p`
- Verify `.env` file has correct credentials
- Test connection: `mysql -u root -p gcuf_student_loan`

### Backend Won't Start
- Check if port 5000 is available
- Verify all dependencies installed: `cd backend && npm install`
- Check TypeScript compilation: `cd backend && npm run build`

### Frontend Won't Connect to Backend
- Verify backend is running on port 5000
- Check `src/services/api.ts` has correct `API_BASE_URL`
- Check CORS settings in `backend/src/app.ts`

### Authentication Issues
- Clear browser localStorage
- Check JWT token is being set after login
- Verify JWT_SECRET matches in `.env`

## Next Steps

1. Update dashboard components to use API (see API Integration Status above)
2. Add file upload handling for documents (currently simulated)
3. Add error boundaries for better error handling
4. Add loading states for all API calls
5. Add form validation and user feedback
6. Add pagination for large data sets
7. Add search and filtering capabilities
8. Add email notifications (optional)
9. Add PDF generation for transcripts (optional)
10. Add unit tests (optional)

## Support

For issues:
1. Check `backend/README.md` for detailed API documentation
2. Check browser console for frontend errors
3. Check backend terminal for server errors
4. Verify database connectivity
