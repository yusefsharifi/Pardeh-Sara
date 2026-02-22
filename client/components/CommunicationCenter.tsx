import { useState, useEffect } from "react";
import {
  Mail, MessageSquare, Phone, Send, Reply, Archive, Star,
  Search, Filter, Eye, Trash2, Plus, Settings, Download,
  Clock, User, CheckCircle, AlertCircle, Loader2, Tag,
  ExternalLink, MoreVertical, Flag, Save, Edit
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { contentApi, handleApiError } from "@/lib/api";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  type: 'contact' | 'support' | 'complaint' | 'suggestion';
  status: 'new' | 'read' | 'replied' | 'resolved' | 'archived';
  priority: 'low' | 'medium' | 'high';
  source: 'website' | 'email' | 'phone' | 'social';
  createdAt: string;
  repliedAt?: string;
  reply?: string;
  tags: string[];
  starred: boolean;
}

interface EmailTemplate {
  id: number;
  name: string;
  subject: string;
  content: string;
  type: 'welcome' | 'order_confirmation' | 'shipping' | 'support' | 'newsletter';
  active: boolean;
  variables: string[];
}

interface NewsletterSubscriber {
  id: number;
  email: string;
  name?: string;
  status: 'active' | 'unsubscribed' | 'bounced';
  subscribedAt: string;
  source: string;
  tags: string[];
}

const CommunicationCenter = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("messages");
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadMessages();
    loadEmailTemplates();
    loadSubscribers();
  }, []);

  const loadMessages = async () => {
    try {
      const response = await contentApi.getMessages();
      if (response.data) {
        setMessages(response.data);
        return;
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }

    // Fallback to mock data
    const mockMessages: ContactMessage[] = [
      {
        id: 1,
        name: "احمد محمدی",
        email: "ahmad@example.com",
        phone: "09121234567",
        subject: "سوال در مو��د محصول",
        message: "سلام، می‌خواستم در مورد پرده‌های تاریک بیشتر بدانم. آیا واقعاً نور را کاملاً مسدود می‌کنند؟",
        type: 'contact',
        status: 'new',
        priority: 'medium',
        source: 'website',
        createdAt: "2024-01-20 14:30",
        tags: ["محصول", "پرده تاریک"],
        starred: false
      },
      {
        id: 2,
        name: "فاطمه احمدی",
        email: "fateme@example.com",
        subject: "مشکل در پرداخت",
        message: "سلام، هنگام پرداخت با خطا مواجه شدم. لطفاً راهنمایی کنید.",
        type: 'support',
        status: 'read',
        priority: 'high',
        source: 'website',
        createdAt: "2024-01-20 12:15",
        reply: "سلام، مشکل پرداخت حل شده است. لطفاً مجدداً تلاش کنید.",
        repliedAt: "2024-01-20 15:20",
        tags: ["پرداخت", "فنی"],
        starred: true
      },
      {
        id: 3,
        name: "علی رضایی",
        email: "ali@example.com",
        phone: "09351234567",
        subject: "پیشنهاد بهبود سایت",
        message: "سایت خیلی خوبه ولی بهتره فیلتر رنگ‌بندی هم اضافه کنید.",
        type: 'suggestion',
        status: 'replied',
        priority: 'low',
        source: 'website',
        createdAt: "2024-01-19 16:45",
        reply: "متشکریم از پیشنهادتان. این ویژگی در آپدیت بعدی اضافه خواهد شد.",
        repliedAt: "2024-01-19 18:30",
        tags: ["پیشنهاد", "UI/UX"],
        starred: false
      }
    ];
    setMessages(mockMessages);
  };

  const loadEmailTemplates = () => {
    const mockTemplates: EmailTemplate[] = [
      {
        id: 1,
        name: "ایمیل خوش‌آمدگویی",
        subject: "خوش آمدید به فروشگاه پرده‌های مدرن",
        content: `سلام {{name}},

از عضویت شما در فروشگاه پرده‌های مدرن خوشحالیم!

ما بهترین پرده‌های کلاسیک و مدرن را با کیفیت عالی ارائه می‌دهیم.

با تشکر،
تیم پرده‌های مدرن`,
        type: 'welcome',
        active: true,
        variables: ['name', 'email']
      },
      {
        id: 2,
        name: "تأیید سفارش",
        subject: "سفارش شما با موفقیت ثبت شد - ش��اره {{order_id}}",
        content: `سلام {{name}},

سفارش شما با شماره {{order_id}} با موفقیت ثبت شد.

جزئیات سفارش:
- تعداد اقلام: {{item_count}}
- مبلغ کل: {{total_amount}} تومان
- آدرس ارسال: {{shipping_address}}

سفارش شما در کمترین زمان ممکن ارسال ��واهد شد.

با تشکر،
تیم پرده‌های مدرن`,
        type: 'order_confirmation',
        active: true,
        variables: ['name', 'order_id', 'item_count', 'total_amount', 'shipping_address']
      }
    ];
    setEmailTemplates(mockTemplates);
  };

  const loadSubscribers = () => {
    const mockSubscribers: NewsletterSubscriber[] = [
      {
        id: 1,
        email: "ahmad@example.com",
        name: "احمد محمدی",
        status: 'active',
        subscribedAt: "2024-01-15",
        source: "website",
        tags: ["مشتری جدید"]
      },
      {
        id: 2,
        email: "sara@example.com",
        name: "سارا احمدی",
        status: 'active',
        subscribedAt: "2024-01-10",
        source: "newsletter",
        tags: ["مشتری وفادار"]
      }
    ];
    setSubscribers(mockSubscribers);
  };

  const messageTypes = [
    { value: 'all', label: 'همه انواع' },
    { value: 'contact', label: 'تماس عمومی' },
    { value: 'support', label: 'پشتیبانی فنی' },
    { value: 'complaint', label: 'شکایت' },
    { value: 'suggestion', label: 'پیشنهاد' }
  ];

  const statusOptions = [
    { value: 'all', label: 'همه وضعیت‌ها' },
    { value: 'new', label: 'جدید' },
    { value: 'read', label: 'خوانده شده' },
    { value: 'replied', label: 'پاسخ داده شده' },
    { value: 'resolved', label: 'حل شده' },
    { value: 'archived', label: 'بایگانی شده' }
  ];

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800'
  };

  const statusColors = {
    new: 'bg-blue-100 text-blue-800',
    read: 'bg-gray-100 text-gray-800',
    replied: 'bg-green-100 text-green-800',
    resolved: 'bg-purple-100 text-purple-800',
    archived: 'bg-slate-100 text-slate-800'
  };

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || message.status === statusFilter;
    const matchesType = typeFilter === 'all' || message.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleReply = async (messageId: number) => {
    if (!replyText.trim()) {
      toast({
        title: "خطا",
        description: "لطفاً متن پاسخ را وارد کنید",
        variant: "destructive",
      });
      return;
    }

    setSending(true);
    try {
      await contentApi.updateMessage(messageId, {
        status: 'replied',
        reply: replyText
      });

      await loadMessages();
      setReplyText("");
      setIsMessageDialogOpen(false);

      toast({
        title: "موفق",
        description: "پاسخ ارسال شد",
      });
    } catch (error) {
      console.error('Error sending reply:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (messageId: number, newStatus: string) => {
    try {
      await contentApi.updateMessage(messageId, { status: newStatus });
      await loadMessages();
    } catch (error) {
      console.error('Error updating message status:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const handleStarToggle = async (messageId: number) => {
    try {
      const message = messages.find(m => m.id === messageId);
      if (message) {
        await contentApi.updateMessage(messageId, { starred: !message.starred });
        await loadMessages();
      }
    } catch (error) {
      console.error('Error toggling star:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const stats = [
    { 
      title: "پیام‌های جدید", 
      value: messages.filter(m => m.status === 'new').length.toString(), 
      icon: Mail, 
      color: "text-blue-600"
    },
    { 
      title: "در انتظار پاسخ", 
      value: messages.filter(m => m.status === 'read').length.toString(), 
      icon: MessageSquare, 
      color: "text-orange-600"
    },
    { 
      title: "پاسخ داده شده", 
      value: messages.filter(m => m.status === 'replied').length.toString(), 
      icon: CheckCircle, 
      color: "text-green-600"
    },
    { 
      title: "اعضای خبرنامه", 
      value: subscribers.filter(s => s.status === 'active').length.toString(), 
      icon: User, 
      color: "text-purple-600"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">مرکز ارتباطات</h2>
          <p className="text-muted-foreground persian">
            مدیریت پیام‌ها، ایمیل‌ها و ارتباطات مشتریان
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground persian">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold persian">{stat.value}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="messages" className="persian">پیام‌ها</TabsTrigger>
          <TabsTrigger value="templates" className="persian">قالب‌های ایمیل</TabsTrigger>
          <TabsTrigger value="newsletter" className="persian">خبرنامه</TabsTrigger>
          <TabsTrigger value="settings" className="persian">تنظیمات</TabsTrigger>
        </TabsList>

        {/* Messages Tab */}
        <TabsContent value="messages">
          <div className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="جستجو در پیام‌ها..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pr-10 persian"
                      />
                    </div>
                    
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full sm:w-48 persian">
                        <SelectValue placeholder="وضعیت" />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((status) => (
                          <SelectItem key={status.value} value={status.value} className="persian">
                            {status.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger className="w-full sm:w-48 persian">
                        <SelectValue placeholder="نوع پیام" />
                      </SelectTrigger>
                      <SelectContent>
                        {messageTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value} className="persian">
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" className="persian">
                      <Download className="w-4 h-4 mr-2" />
                      خروجی اکسل
                    </Button>
                    <Button variant="outline" className="persian">
                      <Archive className="w-4 h-4 mr-2" />
                      بایگانی انبوه
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Messages Table */}
            <Card>
              <CardHeader>
                <CardTitle className="persian">پیام‌های دریافتی ({filteredMessages.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="persian text-right">فرستنده</TableHead>
                        <TableHead className="persian text-right">موضوع</TableHead>
                        <TableHead className="persian text-right">نوع</TableHead>
                        <TableHead className="persian text-right">وضعیت</TableHead>
                        <TableHead className="persian text-right">اولویت</TableHead>
                        <TableHead className="persian text-right">تاریخ</TableHead>
                        <TableHead className="persian text-right">عملیات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMessages.map((message) => (
                        <TableRow key={message.id} className={message.status === 'new' ? 'bg-blue-50' : ''}>
                          <TableCell className="persian">
                            <div className="flex items-center gap-2">
                              {message.starred && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
                              <div>
                                <div className="font-medium">{message.name}</div>
                                <div className="text-sm text-muted-foreground">{message.email}</div>
                                {message.phone && (
                                  <div className="text-sm text-muted-foreground">{message.phone}</div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="persian">
                            <div className="max-w-xs">
                              <div className="font-medium truncate">{message.subject}</div>
                              <div className="text-sm text-muted-foreground truncate">{message.message}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="persian">
                              {messageTypes.find(t => t.value === message.type)?.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={`persian ${statusColors[message.status]}`}>
                              {statusOptions.find(s => s.value === message.status)?.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={`persian ${priorityColors[message.priority]}`}>
                              {message.priority === 'high' ? 'بالا' : 
                               message.priority === 'medium' ? 'متوسط' : 'پایین'}
                            </Badge>
                          </TableCell>
                          <TableCell className="persian text-sm">
                            {message.createdAt}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleStarToggle(message.id)}
                                title="ستاره"
                              >
                                <Star className={`w-4 h-4 ${message.starred ? 'text-yellow-500 fill-current' : ''}`} />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  setSelectedMessage(message);
                                  setIsMessageDialogOpen(true);
                                  if (message.status === 'new') {
                                    handleStatusChange(message.id, 'read');
                                  }
                                }}
                                title="مشاهده و پاسخ"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button size="icon" variant="ghost">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="persian">
                                  <DropdownMenuItem onClick={() => handleStatusChange(message.id, 'resolved')}>
                                    حل شده
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusChange(message.id, 'archived')}>
                                    بایگانی
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem className="text-red-600">
                                    حذف
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Email Templates Tab */}
        <TabsContent value="templates">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="persian">قالب‌های ایمیل</CardTitle>
              <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={() => {
                      setSelectedTemplate({
                        id: 0,
                        name: "",
                        subject: "",
                        content: "",
                        type: 'welcome',
                        active: true,
                        variables: []
                      });
                    }}
                    className="persian"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    قالب جدید
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="persian">
                      {selectedTemplate?.id === 0 ? "افزودن قالب جدید" : "ویرایش قالب"}
                    </DialogTitle>
                  </DialogHeader>
                  
                  {selectedTemplate && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="templateName" className="persian">نام قالب</Label>
                          <Input
                            id="templateName"
                            value={selectedTemplate.name}
                            onChange={(e) => setSelectedTemplate({
                              ...selectedTemplate,
                              name: e.target.value
                            })}
                            className="persian"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="persian">نوع قالب</Label>
                          <Select 
                            value={selectedTemplate.type} 
                            onValueChange={(value: any) => setSelectedTemplate({
                              ...selectedTemplate, 
                              type: value
                            })}
                          >
                            <SelectTrigger className="persian">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="welcome" className="persian">خوش‌آمدگویی</SelectItem>
                              <SelectItem value="order_confirmation" className="persian">تأیید سفارش</SelectItem>
                              <SelectItem value="shipping" className="persian">ارسال</SelectItem>
                              <SelectItem value="support" className="persian">پشتیبانی</SelectItem>
                              <SelectItem value="newsletter" className="persian">خبرنامه</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="subject" className="persian">موضوع ایمیل</Label>
                        <Input
                          id="subject"
                          value={selectedTemplate.subject}
                          onChange={(e) => setSelectedTemplate({
                            ...selectedTemplate,
                            subject: e.target.value
                          })}
                          className="persian"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="content" className="persian">متن ایمیل</Label>
                        <Textarea
                          id="content"
                          value={selectedTemplate.content}
                          onChange={(e) => setSelectedTemplate({
                            ...selectedTemplate,
                            content: e.target.value
                          })}
                          className="persian min-h-[200px]"
                          placeholder="متن ایمیل را اینجا بنویسید..."
                        />
                        <p className="text-sm text-muted-foreground persian">
                          می‌توانید از متغ��رهایی مانند {"{{name}}"}, {"{{email}}"}, {"{{order_id}}"} استفاده کنید
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={selectedTemplate.active}
                          onCheckedChange={(checked) => setSelectedTemplate({
                            ...selectedTemplate,
                            active: checked
                          })}
                        />
                        <Label className="persian">فعال</Label>
                      </div>

                      <div className="flex justify-end gap-2 pt-4">
                        <Button 
                          variant="outline" 
                          onClick={() => setIsTemplateDialogOpen(false)}
                          className="persian"
                        >
                          لغو
                        </Button>
                        <Button 
                          onClick={() => {
                            // Handle save template
                            setIsTemplateDialogOpen(false);
                            toast({
                              title: "موفق",
                              description: "قالب ذخیره شد",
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
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {emailTemplates.map((template) => (
                  <Card key={template.id} className={`${template.active ? '' : 'opacity-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold persian">{template.name}</h3>
                          <p className="text-sm text-muted-foreground persian">{template.subject}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline" className="persian">
                              {template.type}
                            </Badge>
                            <Badge variant={template.active ? "default" : "secondary"} className="persian">
                              {template.active ? "فعال" : "غیرفعال"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              setSelectedTemplate(template);
                              setIsTemplateDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            title="پیش‌نمایش"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Newsletter Tab */}
        <TabsContent value="newsletter">
          <Card>
            <CardHeader>
              <CardTitle className="persian">مدیریت خبرنامه</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold persian">{subscribers.filter(s => s.status === 'active').length}</div>
                      <div className="text-sm text-muted-foreground persian">مشترک فعال</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold persian">{subscribers.filter(s => s.status === 'unsubscribed').length}</div>
                      <div className="text-sm text-muted-foreground persian">لغو ��شتراک</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold persian">0</div>
                      <div className="text-sm text-muted-foreground persian">ایمیل ارسالی این ماه</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="flex gap-4">
                  <Button className="persian">
                    <Send className="w-4 h-4 mr-2" />
                    ارسال خبرنامه جدید
                  </Button>
                  <Button variant="outline" className="persian">
                    <Download className="w-4 h-4 mr-2" />
                    خروجی لیست مشترکین
                  </Button>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="persian text-right">ایمیل</TableHead>
                      <TableHead className="persian text-right">نام</TableHead>
                      <TableHead className="persian text-right">وضعیت</TableHead>
                      <TableHead className="persian text-right">تاریخ عضویت</TableHead>
                      <TableHead className="persian text-right">منبع</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscribers.map((subscriber) => (
                      <TableRow key={subscriber.id}>
                        <TableCell className="font-medium">{subscriber.email}</TableCell>
                        <TableCell className="persian">{subscriber.name || '-'}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={subscriber.status === 'active' ? 'default' : 'secondary'}
                            className="persian"
                          >
                            {subscriber.status === 'active' ? 'فعال' : 'غیرفعال'}
                          </Badge>
                        </TableCell>
                        <TableCell className="persian">{subscriber.subscribedAt}</TableCell>
                        <TableCell className="persian">{subscriber.source}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="persian">تنظیمات ارتباطات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold persian">تنظیمات ایمیل</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="persian">سرور SMTP</Label>
                      <Input placeholder="smtp.gmail.com" />
                    </div>
                    <div className="space-y-2">
                      <Label className="persian">پورت</Label>
                      <Input placeholder="587" />
                    </div>
                    <div className="space-y-2">
                      <Label className="persian">نام کاربری</Label>
                      <Input placeholder="your-email@gmail.com" />
                    </div>
                    <div className="space-y-2">
                      <Label className="persian">رمز عبور</Label>
                      <Input type="password" placeholder="••••••••" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold persian">اعلان‌ها</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="persian">اعلان پیام جدید</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">اعلان سفارش جدید</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">خلاصه روزانه</Label>
                      <Switch />
                    </div>
                  </div>
                </div>

                <Button className="persian">
                  <Save className="w-4 h-4 mr-2" />
                  ذخیره تنظیمات
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Message Detail Dialog */}
      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="persian">جزئیات پیام</DialogTitle>
          </DialogHeader>
          
          {selectedMessage && (
            <div className="space-y-4">
              <div className="border-b pb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold persian">{selectedMessage.subject}</h3>
                  <div className="flex gap-2">
                    <Badge className={`persian ${priorityColors[selectedMessage.priority]}`}>
                      {selectedMessage.priority === 'high' ? 'بالا' : 
                       selectedMessage.priority === 'medium' ? 'متوسط' : 'پایین'}
                    </Badge>
                    <Badge className={`persian ${statusColors[selectedMessage.status]}`}>
                      {statusOptions.find(s => s.value === selectedMessage.status)?.label}
                    </Badge>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground persian">
                  از: {selectedMessage.name} ({selectedMessage.email})
                  {selectedMessage.phone && ` - ${selectedMessage.phone}`}
                </div>
                <div className="text-sm text-muted-foreground persian">
                  تاریخ: {selectedMessage.createdAt}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="persian">متن پیام:</Label>
                <div className="p-3 bg-gray-50 rounded-lg persian text-sm">
                  {selectedMessage.message}
                </div>
              </div>

              {selectedMessage.reply && (
                <div className="space-y-2">
                  <Label className="persian">پاسخ ارسال شده:</Label>
                  <div className="p-3 bg-green-50 rounded-lg persian text-sm">
                    {selectedMessage.reply}
                  </div>
                  <div className="text-xs text-muted-foreground persian">
                    ارسال شده در: {selectedMessage.repliedAt}
                  </div>
                </div>
              )}

              {!selectedMessage.reply && (
                <div className="space-y-2">
                  <Label htmlFor="reply" className="persian">پاسخ:</Label>
                  <Textarea
                    id="reply"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="persian"
                    rows={4}
                    placeholder="پاسخ خود را اینجا بنویسید..."
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsMessageDialogOpen(false)}
                  className="persian"
                >
                  بستن
                </Button>
                {!selectedMessage.reply && (
                  <Button 
                    onClick={() => handleReply(selectedMessage.id)} 
                    disabled={sending}
                    className="persian"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ارسال...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        ارسال پاسخ
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CommunicationCenter;
