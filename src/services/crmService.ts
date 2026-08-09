import {
  Customer, Property, Opportunity, Task, Appointment, Transaction,
  MarketingContent, AISalesPlan, SavedAIContent, Interaction
} from '../types';
import {
  DEMO_CUSTOMERS, DEMO_PROPERTIES, DEMO_OPPORTUNITIES,
  DEMO_TASKS, DEMO_APPOINTMENTS, DEMO_TRANSACTIONS, DEMO_INTERACTIONS
} from '../data/demoData';
import { FirestoreService } from './firestoreService';
import { auth } from '../firebase/config';

const LOCAL_STORAGE_KEY_PREFIX = 'realestateos_data_';

function getStorage<T>(key: string, defaultData: T): T {
  try {
    const item = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + key);
    if (!item) {
      localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(item);
  } catch (err) {
    console.warn(`Error reading ${key} from localStorage, falling back to defaults`, err);
    return defaultData;
  }
}

function setStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error writing ${key} to localStorage`, err);
  }
}

export class CRMService {
  // Customers
  static getCustomers(): Customer[] {
    return getStorage<Customer[]>('customers', DEMO_CUSTOMERS);
  }

  static saveCustomer(customer: Customer): Customer {
    const customers = this.getCustomers();
    const index = customers.findIndex(c => c.id === customer.id);
    const updatedCustomer = {
      ...customer,
      userId: auth.currentUser?.uid || customer.userId || 'demo-user',
      updatedAt: new Date().toISOString()
    };

    if (index >= 0) {
      customers[index] = updatedCustomer;
    } else {
      updatedCustomer.createdAt = updatedCustomer.createdAt || new Date().toISOString();
      customers.unshift(updatedCustomer);
    }
    setStorage('customers', customers);

    if (auth.currentUser) {
      FirestoreService.saveDocument('customers', updatedCustomer).catch(err => {
        console.warn('Firestore sync failed for customer:', err);
      });
    }

    return updatedCustomer;
  }

  static deleteCustomer(id: string): void {
    const customers = this.getCustomers().filter(c => c.id !== id);
    setStorage('customers', customers);

    if (auth.currentUser) {
      FirestoreService.deleteDocument('customers', id).catch(err => {
        console.warn('Firestore delete failed for customer:', err);
      });
    }
  }

  // Properties
  static getProperties(): Property[] {
    return getStorage<Property[]>('properties', DEMO_PROPERTIES);
  }

  static saveProperty(property: Property): Property {
    const properties = this.getProperties();
    const index = properties.findIndex(p => p.id === property.id);
    const updatedProperty = {
      ...property,
      userId: auth.currentUser?.uid || property.userId || 'demo-user',
      updatedAt: new Date().toISOString()
    };

    if (index >= 0) {
      properties[index] = updatedProperty;
    } else {
      updatedProperty.createdAt = updatedProperty.createdAt || new Date().toISOString();
      properties.unshift(updatedProperty);
    }
    setStorage('properties', properties);

    if (auth.currentUser) {
      FirestoreService.saveDocument('properties', updatedProperty).catch(err => {
        console.warn('Firestore sync failed for property:', err);
      });
    }

    return updatedProperty;
  }

  static deleteProperty(id: string): void {
    const properties = this.getProperties().filter(p => p.id !== id);
    setStorage('properties', properties);

    if (auth.currentUser) {
      FirestoreService.deleteDocument('properties', id).catch(err => {
        console.warn('Firestore delete failed for property:', err);
      });
    }
  }

  // Opportunities / Pipeline
  static getOpportunities(): Opportunity[] {
    return getStorage<Opportunity[]>('opportunities', DEMO_OPPORTUNITIES);
  }

  static saveOpportunity(opportunity: Opportunity): Opportunity {
    const opportunities = this.getOpportunities();
    const index = opportunities.findIndex(o => o.id === opportunity.id);
    if (index >= 0) {
      opportunities[index] = { ...opportunity, updatedAt: new Date().toISOString() };
    } else {
      opportunities.unshift({ ...opportunity, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    setStorage('opportunities', opportunities);
    return opportunity;
  }

  static updateOpportunityStage(id: string, newStage: Opportunity['stage']): void {
    const opportunities = this.getOpportunities();
    const opp = opportunities.find(o => o.id === id);
    if (opp) {
      opp.stage = newStage;
      opp.updatedAt = new Date().toISOString();
      setStorage('opportunities', opportunities);
    }
  }

  static deleteOpportunity(id: string): void {
    const opportunities = this.getOpportunities().filter(o => o.id !== id);
    setStorage('opportunities', opportunities);
  }

  // Tasks
  static getTasks(): Task[] {
    return getStorage<Task[]>('tasks', DEMO_TASKS);
  }

  static autoSyncTaskToInteraction(task: Task, isCompletion: boolean = false) {
    if (!task.customerId) return;
    const typeMap: Record<string, Interaction['type']> = {
      call: 'Gói điện',
      message: 'Nhắn tin Zalo/FB',
      send_property: 'Gửi tài liệu BĐS',
      viewing: 'Dẫn xem thực địa',
      meeting: 'Đàm phán giá',
      negotiation: 'Đàm phán giá',
      contract: 'Đàm phán giá',
      followup: 'Ghi chú'
    };
    const interType = typeMap[task.type] || 'Ghi chú';
    const noteText = isCompletion
      ? `[HOÀN THÀNH CÔNG VIỆC] ${task.title}${task.description ? ' - ' + task.description : ''}`
      : `[CÔNG VIỆC LÊN LỊCH] ${task.title} (Hạn chót: ${task.dueDate})${task.description ? ' - ' + task.description : ''}`;

    this.saveInteraction({
      id: 'inter-task-' + task.id + '-' + (isCompletion ? 'completed' : 'created') + '-' + Date.now(),
      userId: auth.currentUser?.uid || task.userId || 'demo-user',
      customerId: task.customerId,
      customerName: task.customerName || 'Khách hàng',
      propertyId: task.propertyId,
      propertyTitle: task.propertyTitle,
      type: interType,
      notes: noteText,
      sentiment: 'Tích cực',
      date: new Date().toISOString()
    });

    // Update customer status
    const customers = this.getCustomers();
    const cust = customers.find(c => c.id === task.customerId);
    if (cust) {
      let newStatus = cust.status;
      if (task.type === 'viewing' && (cust.status === 'new' || cust.status === 'consulting' || cust.status === 'potential')) {
        newStatus = 'viewing';
      } else if ((task.type === 'negotiation' || task.type === 'contract') && cust.status !== 'closed') {
        newStatus = 'negotiating';
      } else if (isCompletion && cust.status === 'new') {
        newStatus = 'consulting';
      }
      if (newStatus !== cust.status) {
        cust.status = newStatus;
        cust.updatedAt = new Date().toISOString();
        this.saveCustomer(cust);
      }
    }
  }

  static saveTask(task: Task): Task {
    const tasks = this.getTasks();
    const index = tasks.findIndex(t => t.id === task.id);

    // Fill customerName if missing
    if (task.customerId && !task.customerName) {
      const cust = this.getCustomers().find(c => c.id === task.customerId);
      if (cust) task.customerName = cust.name;
    }

    if (index >= 0) {
      tasks[index] = { ...task, updatedAt: new Date().toISOString() };
    } else {
      tasks.unshift({ ...task, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      // Auto-log interaction for new task
      this.autoSyncTaskToInteraction(task, false);
    }
    setStorage('tasks', tasks);

    if (auth.currentUser) {
      FirestoreService.saveDocument('tasks', task).catch(err => {
        console.warn('Firestore sync failed for task:', err);
      });
    }

    return task;
  }

  static toggleTaskStatus(id: string): void {
    const tasks = this.getTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
      const wasPending = task.status !== 'completed';
      task.status = wasPending ? 'completed' : 'pending';
      task.updatedAt = new Date().toISOString();
      setStorage('tasks', tasks);

      if (wasPending) {
        this.autoSyncTaskToInteraction(task, true);
      }

      if (auth.currentUser) {
        FirestoreService.saveDocument('tasks', task).catch(err => {
          console.warn('Firestore sync failed for task status:', err);
        });
      }
    }
  }

  static deleteTask(id: string): void {
    const tasks = this.getTasks().filter(t => t.id !== id);
    setStorage('tasks', tasks);

    if (auth.currentUser) {
      FirestoreService.deleteDocument('tasks', id).catch(err => {
        console.warn('Firestore delete failed for task:', err);
      });
    }
  }

  // Appointments
  static getAppointments(): Appointment[] {
    return getStorage<Appointment[]>('appointments', DEMO_APPOINTMENTS);
  }

  static autoSyncAppointmentToInteraction(app: Appointment, isCompletion: boolean = false) {
    if (!app.customerId) return;
    const typeMap: Record<string, Interaction['type']> = {
      'Dẫn xem nhà': 'Dẫn xem thực địa',
      'Gặp tư vấn': 'Ghi chú',
      'Thỏa thuận đàm phán': 'Đàm phán giá',
      'Ký hợp đồng đặt cọc': 'Đàm phán giá'
    };
    const interType = typeMap[app.type] || 'Dẫn xem thực địa';
    const noteText = isCompletion
      ? `[HOÀN THÀNH LỊCH HẸN] ${app.title} (${app.type}) - ${app.notes || 'Khách hàng tham gia đúng hẹn'}`
      : `[ĐẶT LỊCH HẸN MỚI] ${app.title} (${app.type}) - Thời gian: ${new Date(app.dateTime).toLocaleString('vi-VN')} tại ${app.location}. ${app.notes || ''}`;

    this.saveInteraction({
      id: 'inter-app-' + app.id + '-' + (isCompletion ? 'completed' : 'scheduled') + '-' + Date.now(),
      userId: auth.currentUser?.uid || app.userId || 'demo-user',
      customerId: app.customerId,
      customerName: app.customerName || 'Khách hàng',
      propertyId: app.propertyId,
      propertyTitle: app.propertyTitle,
      type: interType,
      notes: noteText,
      sentiment: 'Tích cực',
      date: new Date().toISOString()
    });

    // Update customer status
    const customers = this.getCustomers();
    const cust = customers.find(c => c.id === app.customerId);
    if (cust) {
      let newStatus = cust.status;
      if (app.type === 'Dẫn xem nhà') {
        newStatus = 'viewing';
      } else if (app.type === 'Thỏa thuận đàm phán') {
        newStatus = 'negotiating';
      } else if (app.type === 'Ký hợp đồng đặt cọc') {
        newStatus = isCompletion ? 'closed' : 'negotiating';
      } else if (cust.status === 'new') {
        newStatus = 'consulting';
      }

      if (newStatus !== cust.status) {
        cust.status = newStatus;
        cust.updatedAt = new Date().toISOString();
        this.saveCustomer(cust);
      }
    }
  }

  static saveAppointment(appointment: Appointment): Appointment {
    const appointments = this.getAppointments();
    const index = appointments.findIndex(a => a.id === appointment.id);
    const isNew = index < 0;

    const updated = {
      ...appointment,
      userId: auth.currentUser?.uid || appointment.userId || 'demo-user',
      updatedAt: new Date().toISOString()
    };

    if (index >= 0) {
      appointments[index] = updated;
    } else {
      updated.createdAt = updated.createdAt || new Date().toISOString();
      appointments.unshift(updated);
      // Auto sync interaction
      this.autoSyncAppointmentToInteraction(updated, false);
    }
    setStorage('appointments', appointments);

    if (auth.currentUser) {
      FirestoreService.saveDocument('appointments', updated).catch(err => {
        console.warn('Firestore sync failed for appointment:', err);
      });
    }

    return updated;
  }

  static toggleAppointmentStatus(id: string, targetStatus?: 'Scheduled' | 'Completed' | 'Cancelled'): Appointment | null {
    const appointments = this.getAppointments();
    const app = appointments.find(a => a.id === id);
    if (!app) return null;

    const wasCompleted = app.status === 'Completed';

    if (targetStatus) {
      app.status = targetStatus;
    } else {
      app.status = wasCompleted ? 'Scheduled' : 'Completed';
    }
    app.updatedAt = new Date().toISOString();

    if (!wasCompleted && app.status === 'Completed') {
      this.autoSyncAppointmentToInteraction(app, true);
    }

    setStorage('appointments', appointments);

    if (auth.currentUser) {
      FirestoreService.saveDocument('appointments', app).catch(err => {
        console.warn('Firestore sync failed for appointment status:', err);
      });
    }

    return app;
  }

  static deleteAppointment(id: string): void {
    const appointments = this.getAppointments().filter(a => a.id !== id);
    setStorage('appointments', appointments);

    if (auth.currentUser) {
      FirestoreService.deleteDocument('appointments', id).catch(err => {
        console.warn('Firestore delete failed for appointment:', err);
      });
    }
  }

  // Customer Interaction History
  static getInteractions(customerId?: string): Interaction[] {
    const all = getStorage<Interaction[]>('interactions', DEMO_INTERACTIONS);
    if (customerId) {
      return all.filter(i => i.customerId === customerId);
    }
    return all;
  }

  static saveInteraction(interaction: Interaction): Interaction {
    const interactions = getStorage<Interaction[]>('interactions', DEMO_INTERACTIONS);
    const index = interactions.findIndex(i => i.id === interaction.id);
    const updated = {
      ...interaction,
      userId: auth.currentUser?.uid || interaction.userId || 'demo-user',
      date: interaction.date || new Date().toISOString()
    };

    if (index >= 0) {
      interactions[index] = updated;
    } else {
      interactions.unshift(updated);
    }
    setStorage('interactions', interactions);

    if (auth.currentUser) {
      FirestoreService.saveDocument('interactions', updated).catch(err => {
        console.warn('Firestore sync failed for interaction:', err);
      });
    }

    return updated;
  }

  static deleteInteraction(id: string): void {
    const interactions = getStorage<Interaction[]>('interactions', DEMO_INTERACTIONS).filter(i => i.id !== id);
    setStorage('interactions', interactions);

    if (auth.currentUser) {
      FirestoreService.deleteDocument('interactions', id).catch(err => {
        console.warn('Firestore delete failed for interaction:', err);
      });
    }
  }

  // Transactions
  static getTransactions(): Transaction[] {
    return getStorage<Transaction[]>('transactions', DEMO_TRANSACTIONS);
  }

  static saveTransaction(transaction: Transaction): Transaction {
    const transactions = this.getTransactions();
    const index = transactions.findIndex(t => t.id === transaction.id);
    if (index >= 0) {
      transactions[index] = { ...transaction, updatedAt: new Date().toISOString() };
    } else {
      transactions.unshift({ ...transaction, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    setStorage('transactions', transactions);
    return transaction;
  }

  static deleteTransaction(id: string): void {
    const transactions = this.getTransactions().filter(t => t.id !== id);
    setStorage('transactions', transactions);
  }

  // Marketing Contents
  static getMarketingContents(): MarketingContent[] {
    return getStorage<MarketingContent[]>('marketing_contents', []);
  }

  static saveMarketingContent(content: MarketingContent): MarketingContent {
    const contents = this.getMarketingContents();
    const index = contents.findIndex(c => c.id === content.id);
    if (index >= 0) {
      contents[index] = content;
    } else {
      contents.unshift(content);
    }
    setStorage('marketing_contents', contents);
    return content;
  }

  static deleteMarketingContent(id: string): void {
    const contents = this.getMarketingContents().filter(c => c.id !== id);
    setStorage('marketing_contents', contents);
  }

  // Saved AI Contents Repository
  static getSavedAIContents(): SavedAIContent[] {
    const defaultAI: SavedAIContent[] = [
      {
        id: 'ai-demo-1',
        userId: 'user',
        title: 'Kịch bản TikTok 60s: Đặt cọc đất KDC Mỹ Phước',
        type: 'script',
        sourceModule: 'Marketing Hub',
        content: `Cảnh 1 (0-10s): "Đừng bao giờ mua đất Long Xuyên nếu chưa biết điều này!"\nCảnh 2 (10-35s): Quay flycam vị trí đất, giơ sổ hồng riêng 100m2.\nCảnh 3 (35-60s): Gọi ngay Hotline 0901234567 để nhận chiết khấu 2%.`,
        tags: ['TikTok', 'Đất nền', 'An Giang'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ai-demo-2',
        userId: 'user',
        title: 'Sale Pitch BĐS Nhà Phố Mỹ Bình cho khách đầu tư',
        type: 'pitch',
        sourceModule: 'Kho BĐS AI',
        content: `Góc bán hàng: Căn nhà góc 2 mặt tiền đường lớn, vừa ở vừa cho thuê 15tr/tháng. Pháp lý sổ hồng sẵn công chứng sang tên ngay trong ngày.`,
        tags: ['Sale Pitch', 'Nhà phố'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];
    return getStorage<SavedAIContent[]>('saved_ai_contents', defaultAI);
  }

  static saveAIContent(content: SavedAIContent): SavedAIContent {
    const items = this.getSavedAIContents();
    const index = items.findIndex(i => i.id === content.id);
    if (index >= 0) {
      items[index] = { ...content, updatedAt: new Date().toISOString() };
    } else {
      items.unshift({ ...content, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    setStorage('saved_ai_contents', items);
    return content;
  }

  static deleteAIContent(id: string): void {
    const items = this.getSavedAIContents().filter(i => i.id !== id);
    setStorage('saved_ai_contents', items);
  }

  // Sales Plan
  static getSalesPlan(): AISalesPlan | null {
    return getStorage<AISalesPlan | null>('sales_plan', {
      targetIncome: 100000000,
      timeframeMonths: 1,
      targetRevenue: 4000000000,
      expectedCommissionPct: 2.5,
      dealsNeeded: 2,
      viewingsNeeded: 12,
      appointmentsNeeded: 20,
      leadsNeeded: 45,
      dailyCallsCount: 15,
      weeklyMilestones: [
        'Tuần 1: Tiếp cận 15 lead mới, đăng 5 video TikTok/FB Reels',
        'Tuần 2: Thực hiện 6 cuộc dẫn xem thực địa, lọc 3 khách nét',
        'Tuần 3: Đàm phán giá 2 căn nhà phố Mỹ Bình & Mỹ Phước',
        'Tuần 4: Chốt đặt cọc 1 căn, nhận hoa hồng 100 triệu'
      ],
      advice: [
        'Tập trung khách hàng phân khúc tài chính 2-4 tỷ tại Long Xuyên.',
        'Mỗi sáng gọi 5 cuộc nhắc hẹn & đăng 1 video thực địa BĐS.'
      ]
    });
  }

  static saveSalesPlan(plan: AISalesPlan): void {
    setStorage('sales_plan', plan);
  }

  // Reset to Demo Data
  static resetToDemoData(): void {
    setStorage('customers', DEMO_CUSTOMERS);
    setStorage('properties', DEMO_PROPERTIES);
    setStorage('opportunities', DEMO_OPPORTUNITIES);
    setStorage('tasks', DEMO_TASKS);
    setStorage('appointments', DEMO_APPOINTMENTS);
    setStorage('transactions', DEMO_TRANSACTIONS);
    setStorage('marketing_contents', []);
  }
}
