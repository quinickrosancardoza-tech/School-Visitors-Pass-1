import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Checkbox } from "../ui/checkbox";
import { Alert, AlertDescription } from "../ui/alert";
import { Badge } from "../ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { UserPlus, Edit, Trash2, Search, CheckCircle, AlertCircle, X } from "lucide-react";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

interface Employee {
  email: string;
  first_name: string;
  last_name: string;
  employee_id: string;
  department: string;
  position: string;
  contact_number: string;
  is_office_head: boolean;
  created_at: string;
}

export function ManageEmployees() {
  const [view, setView] = useState<"list" | "add" | "edit">("list");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    employeeId: "",
    email: "",
    password: "",
    department: "",
    position: "",
    contactNumber: "",
    isOfficeHead: false
  });
  
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (view === "list") {
      loadEmployees();
      
      // Auto-refresh every 10 seconds to catch profile updates
      const intervalId = setInterval(() => {
        loadEmployees();
      }, 10000);
      
      return () => clearInterval(intervalId);
    }
  }, [view]);

  useEffect(() => {
    const filtered = employees.filter(emp =>
      (emp.first_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (emp.last_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (emp.email?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (emp.employee_id?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (emp.department?.toLowerCase() || '').includes(searchQuery.toLowerCase())
    );
    setFilteredEmployees(filtered);
  }, [searchQuery, employees]);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      // Try to load from localStorage first (includes profile updates)
      const localEmployees = localStorage.getItem('all_employees');
      if (localEmployees) {
        const parsedEmployees = JSON.parse(localEmployees);
        if (parsedEmployees.length > 0) {
          setEmployees(parsedEmployees);
          setLoading(false);
          return;
        }
      }

      // Fall back to server if localStorage is empty
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/get-all-employees`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`
          }
        }
      );

      const result = await response.json();
      if (result.success) {
        const employeeList = result.employees || [];
        setEmployees(employeeList);
        // Store in localStorage for future access
        localStorage.setItem('all_employees', JSON.stringify(employeeList));
      }
    } catch (err) {
      console.error("Error loading employees:", err);
      // Try localStorage as fallback
      const localEmployees = localStorage.getItem('all_employees');
      if (localEmployees) {
        setEmployees(JSON.parse(localEmployees));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async () => {
    setError("");
    setSuccess("");
    
    if (!formData.firstName || !formData.lastName || !formData.employeeId || !formData.email || !formData.password || !formData.department || !formData.position || !formData.contactNumber) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            first_name: formData.firstName,
            last_name: formData.lastName,
            employee_id: formData.employeeId,
            department: formData.department,
            position: formData.position,
            contact_number: formData.contactNumber,
            is_office_head: formData.isOfficeHead,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.error) {
        setError(result.error || "Failed to create employee account");
      } else {
        setSuccess("Employee account created successfully!");
        resetForm();
        setTimeout(() => setView("list"), 2000);
      }
    } catch (err) {
      console.error("Error creating employee:", err);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormData({
      firstName: employee.first_name,
      lastName: employee.last_name,
      employeeId: employee.employee_id,
      email: employee.email,
      password: "",
      department: employee.department,
      position: employee.position,
      contactNumber: employee.contact_number,
      isOfficeHead: employee.is_office_head
    });
    setView("edit");
  };

  const handleUpdateEmployee = async () => {
    setError("");
    setSuccess("");
    
    if (!formData.firstName || !formData.lastName || !formData.department || !formData.position || !formData.contactNumber) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/update-employee`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: formData.email,
            first_name: formData.firstName,
            last_name: formData.lastName,
            department: formData.department,
            position: formData.position,
            contact_number: formData.contactNumber,
            is_office_head: formData.isOfficeHead,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.error) {
        setError(result.error || "Failed to update employee");
      } else {
        setSuccess("Employee updated successfully!");
        resetForm();
        setTimeout(() => setView("list"), 2000);
      }
    } catch (err) {
      console.error("Error updating employee:", err);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      employeeId: "",
      email: "",
      password: "",
      department: "",
      position: "",
      contactNumber: "",
      isOfficeHead: false
    });
    setSelectedEmployee(null);
  };

  const handleDeleteClick = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setShowDeleteDialog(true);
  };

  const handleDeleteEmployee = async () => {
    if (!employeeToDelete) return;

    setDeleteLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/delete-employee`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: employeeToDelete.email,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.error) {
        setError(result.error || "Failed to delete employee");
        setShowDeleteDialog(false);
        setEmployeeToDelete(null);
      } else {
        setSuccess(`Employee ${employeeToDelete.first_name} ${employeeToDelete.last_name} deleted successfully!`);
        setShowDeleteDialog(false);
        setEmployeeToDelete(null);
        loadEmployees(); // Reload the list
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      console.error("Error deleting employee:", err);
      setError("An error occurred while deleting the employee.");
      setShowDeleteDialog(false);
      setEmployeeToDelete(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const departments = [
    "IT Department",
    "Registrar",
    "Finance Office",
    "Human Resources",
    "Engineering Department",
    "Business Department",
    "Education Department",
    "Library",
    "Student Affairs"
  ];

  const positions = [
    "Security Guard",
    "Security Officer",
    "Department Head",
    "Professor",
    "Instructor",
    "Assistant Professor",
    "Registrar",
    "Assistant Registrar",
    "IT Specialist",
    "System Administrator",
    "Accountant",
    "Finance Officer",
    "HR Manager",
    "HR Assistant",
    "Librarian",
    "Assistant Librarian",
    "Student Affairs Officer",
    "Administrative Assistant",
    "Office Clerk",
    "Janitor",
    "Maintenance Staff"
  ];

  if (view === "add" || view === "edit") {
    return (
      <Card className="bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl text-gray-900">{view === "add" ? "Add" : "Edit"} Employee Account</h2>
            <p className="text-sm text-gray-600">Enter employee information</p>
          </div>
          <Button onClick={() => { setView("list"); resetForm(); }} variant="outline">
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>

        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Last Name *</Label>
              <Input
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label>First Name *</Label>
              <Input
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Employee ID *</Label>
              <Input
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                disabled={loading || view === "edit"}
              />
            </div>
            <div className="space-y-2">
              <Label>Contact Number *</Label>
              <Input
                value={formData.contactNumber}
                onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Department *</Label>
              <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Position *</Label>
              <Select value={formData.position} onValueChange={(value) => setFormData({ ...formData, position: value })} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select position" />
                </SelectTrigger>
                <SelectContent>
                  {positions.map((pos) => (
                    <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Email Address *</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={loading || view === "edit"}
            />
          </div>

          {view === "add" && (
            <div className="space-y-2">
              <Label>Password *</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                disabled={loading}
              />
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isOfficeHead"
              checked={formData.isOfficeHead}
              onCheckedChange={(checked) => setFormData({ ...formData, isOfficeHead: checked as boolean })}
              disabled={loading}
            />
            <Label htmlFor="isOfficeHead" className="cursor-pointer">
              This employee is an Office Head
            </Label>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> To create a security guard account, set the position to "Security Guard". Guards can login using their Employee ID in the Security Guard Portal.
            </p>
          </div>

          <Button
            onClick={view === "add" ? handleAddEmployee : handleUpdateEmployee}
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700"
          >
            {loading ? (view === "add" ? "Creating..." : "Updating...") : (view === "add" ? "Create Employee" : "Update Employee")}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl text-gray-900">Employee Management</h2>
            <p className="text-sm text-gray-600">Add, edit, and view employee accounts</p>
          </div>
          <Button onClick={() => setView("add")} className="gap-2 bg-orange-600 hover:bg-orange-700">
            <UserPlus className="w-4 h-4" />
            Add Employee
          </Button>
        </div>

        {/* Success/Error Messages */}
        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search employees by name, email, ID, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700">Total Employees</p>
            <p className="text-2xl text-blue-900">{employees.length}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-orange-700">Office Heads</p>
            <p className="text-2xl text-orange-900">{employees.filter(e => e.is_office_head).length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-700">Departments</p>
            <p className="text-2xl text-green-900">{new Set(employees.map(e => e.department)).size}</p>
          </div>
        </div>

        {/* Employee List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading employees...</p>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>{searchQuery ? "No employees found matching your search" : "No employees found"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEmployees.map((employee) => (
              <Card key={employee.email} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-medium text-gray-900">
                        {employee.first_name} {employee.last_name}
                      </p>
                      {employee.is_office_head && (
                        <Badge className="bg-orange-100 text-orange-800">Office Head</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 text-sm text-gray-600">
                      <p>ID: {employee.employee_id}</p>
                      <p>Email: {employee.email}</p>
                      <p>Department: {employee.department}</p>
                      <p>Position: {employee.position}</p>
                      <p>Contact: {employee.contact_number}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEditClick(employee)}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDeleteClick(employee)}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the employee account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteEmployee}
              disabled={deleteLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}