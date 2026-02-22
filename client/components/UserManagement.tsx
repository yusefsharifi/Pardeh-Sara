import { useState, useEffect } from "react";
import { User, Edit, Trash2, Plus, Shield, Mail, Phone, Calendar, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/use-toast";

interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
  role: 'admin' | 'customer';
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  // Mock data - در حالت واقعی باید از API دریافت شود
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        // Simulated API call
        const mockUsers: User[] = [
          {
            id: 1,
            email: "admin@curtainsara.com",
            first_name: "مدیر",
            last_name: "سیستم", 
            phone: "09123456789",
            address: "تهران",
            role: "admin",
            is_active: true,
            created_at: "2024-01-01T00:00:00Z"
          },
          {
            id: 2,
            email: "user@example.com",
            first_name: "علی",
            last_name: "احمدی",
            phone: "09123456788",
            address: "اصفهان",
            role: "customer",
            is_active: true,
            created_at: "2024-01-15T00:00:00Z"
          },
          {
            id: 3,
            email: "sara@example.com",
            first_name: "سارا",
            last_name: "محمدی",
            phone: "09123456787",
            address: "شیراز",
            role: "customer", 
            is_active: false,
            created_at: "2024-02-01T00:00:00Z"
          }
        ];
        setUsers(mockUsers);
      } catch (error) {
        console.error('Error loading users:', error);
        toast({
          title: "خطا",
          description: "خطا در بارگذاری کاربران",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.first_name.includes(searchTerm) ||
      user.last_name.includes(searchTerm);
    
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsEditDialogOpen(true);
  };

  const handleToggleUserStatus = async (userId: number) => {
    try {
      // در حالت واقعی باید API call شود
      setUsers(prev => prev.map(user => 
        user.id === userId 
          ? { ...user, is_active: !user.is_active }
          : user
      ));
      
      toast({
        title: "موفق",
        description: "وضعیت کاربر به‌روزرسانی شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در به‌روزرسانی وضعیت کاربر",
        variant: "destructive",
      });
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("آیا از حذف این کاربر اطمینان دارید؟")) {
      return;
    }

    try {
      // در حالت واقعی باید API call شود
      setUsers(prev => prev.filter(user => user.id !== userId));
      
      toast({
        title: "موفق",
        description: "کاربر حذف شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در حذف کاربر",
        variant: "destructive",
      });
    }
  };

  const getUserStats = () => {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.is_active).length;
    const adminUsers = users.filter(u => u.role === 'admin').length;
    const customerUsers = users.filter(u => u.role === 'customer').length;

    return { totalUsers, activeUsers, adminUsers, customerUsers };
  };

  const stats = getUserStats();

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium persian">کل کاربران</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium persian">کاربران فعال</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activeUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium persian">مدیران</CardTitle>
            <Shield className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.adminUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium persian">مشتریان</CardTitle>
            <User className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.customerUsers}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="persian">مدیریت کاربران</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Label htmlFor="search" className="persian">جستجو</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="نام، ایمیل یا تلفن..."
                  className="pl-10 persian"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            <div className="w-full md:w-48">
              <Label htmlFor="role-filter" className="persian">نقش کاربری</Label>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="persian">همه نقش‌ها</SelectItem>
                  <SelectItem value="admin" className="persian">مدیر</SelectItem>
                  <SelectItem value="customer" className="persian">مشتری</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Users Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="persian">نام کاربر</TableHead>
                  <TableHead className="persian">ایمیل</TableHead>
                  <TableHead className="persian">تلفن</TableHead>
                  <TableHead className="persian">نقش</TableHead>
                  <TableHead className="persian">وضعیت</TableHead>
                  <TableHead className="persian">تاریخ عضویت</TableHead>
                  <TableHead className="persian">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      در حال بارگذاری...
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 persian">
                      کاربری یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium persian">
                        {user.first_name} {user.last_name}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell className="persian">{user.phone || '-'}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={user.role === 'admin' ? 'default' : 'secondary'}
                          className="persian"
                        >
                          {user.role === 'admin' ? 'مدیر' : 'مشتری'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={user.is_active ? 'default' : 'destructive'}
                          className="persian"
                        >
                          {user.is_active ? 'فعال' : 'غیرفعال'}
                        </Badge>
                      </TableCell>
                      <TableCell className="persian">
                        {new Date(user.created_at).toLocaleDateString('fa-IR')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleEditUser(user)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleToggleUserStatus(user.id)}
                          >
                            <Shield className={`h-4 w-4 ${user.is_active ? 'text-red-500' : 'text-green-500'}`} />
                          </Button>
                          {user.role !== 'admin' && (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="persian">ویرایش کاربر</DialogTitle>
            <DialogDescription className="persian">
              اطلاعات کاربر را ویرایش کنید
            </DialogDescription>
          </DialogHeader>
          
          {editingUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name" className="persian">نام</Label>
                  <Input
                    id="first_name"
                    value={editingUser.first_name}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      first_name: e.target.value
                    })}
                    className="persian"
                  />
                </div>
                <div>
                  <Label htmlFor="last_name" className="persian">نام خانوادگی</Label>
                  <Input
                    id="last_name"
                    value={editingUser.last_name}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      last_name: e.target.value
                    })}
                    className="persian"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email" className="persian">ایمیل</Label>
                <Input
                  id="email"
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({
                    ...editingUser,
                    email: e.target.value
                  })}
                />
              </div>
              
              <div>
                <Label htmlFor="phone" className="persian">تلفن</Label>
                <Input
                  id="phone"
                  value={editingUser.phone || ''}
                  onChange={(e) => setEditingUser({
                    ...editingUser,
                    phone: e.target.value
                  })}
                  className="persian"
                />
              </div>
              
              <div>
                <Label htmlFor="role" className="persian">نقش کاربری</Label>
                <Select 
                  value={editingUser.role} 
                  onValueChange={(value) => setEditingUser({
                    ...editingUser,
                    role: value as 'admin' | 'customer'
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer" className="persian">مشتری</SelectItem>
                    <SelectItem value="admin" className="persian">مدیر</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="persian">
                  لغو
                </Button>
                <Button 
                  onClick={() => {
                    // در حالت واقعی باید API call شود
                    setUsers(prev => prev.map(u => 
                      u.id === editingUser.id ? editingUser : u
                    ));
                    setIsEditDialogOpen(false);
                    toast({
                      title: "موفق",
                      description: "اطلاعات کاربر به‌روزرسانی شد",
                    });
                  }}
                  className="persian"
                >
                  ذخیره
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserManagement;
