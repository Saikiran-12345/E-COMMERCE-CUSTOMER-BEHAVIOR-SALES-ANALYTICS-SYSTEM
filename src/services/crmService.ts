import { storageService } from './storageService';
import type { CRMNote, CRMTask, CustomerHealthScore, CustomerJourneyEvent } from '../types';

export const crmService = {
  // NOTES CRUD
  getNotes: (customerId?: string): CRMNote[] => {
    const notes = storageService.get<CRMNote[]>(storageService.KEYS.CRM_NOTES) || [];
    if (customerId) {
      return notes.filter(n => n.customerId === customerId).sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }
    return notes;
  },

  addNote: (note: Omit<CRMNote, 'noteId' | 'createdAt'>): CRMNote => {
    const notes = storageService.get<CRMNote[]>(storageService.KEYS.CRM_NOTES) || [];
    const newNote: CRMNote = {
      ...note,
      noteId: storageService.generateId('note'),
      createdAt: new Date().toISOString()
    };
    notes.unshift(newNote);
    storageService.set(storageService.KEYS.CRM_NOTES, notes);
    storageService.logActivity('CREATE_CRM_NOTE', `Added CRM note for customer ID ${note.customerId}`, 'customer', note.customerId);
    return newNote;
  },

  deleteNote: (noteId: string): void => {
    const notes = storageService.get<CRMNote[]>(storageService.KEYS.CRM_NOTES) || [];
    const note = notes.find(n => n.noteId === noteId);
    if (!note) return;
    const filtered = notes.filter(n => n.noteId !== noteId);
    storageService.set(storageService.KEYS.CRM_NOTES, filtered);
    storageService.logActivity('DELETE_CRM_NOTE', `Deleted CRM note ID ${noteId}`, 'customer', note.customerId);
  },

  togglePinNote: (noteId: string): void => {
    const notes = storageService.get<CRMNote[]>(storageService.KEYS.CRM_NOTES) || [];
    const updated = notes.map(n => n.noteId === noteId ? { ...n, isPinned: !n.isPinned } : n);
    storageService.set(storageService.KEYS.CRM_NOTES, updated);
  },

  // TASKS CRUD
  getTasks: (customerId?: string): CRMTask[] => {
    const tasks = storageService.get<CRMTask[]>(storageService.KEYS.CRM_TASKS) || [];
    if (customerId) {
      return tasks.filter(t => t.customerId === customerId).sort((a, b) => 
        new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      );
    }
    return tasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  },

  addTask: (task: Omit<CRMTask, 'taskId' | 'createdAt' | 'status'>): CRMTask => {
    const tasks = storageService.get<CRMTask[]>(storageService.KEYS.CRM_TASKS) || [];
    const newTask: CRMTask = {
      ...task,
      taskId: storageService.generateId('task'),
      status: 'TODO',
      createdAt: new Date().toISOString()
    };
    tasks.unshift(newTask);
    storageService.set(storageService.KEYS.CRM_TASKS, tasks);
    storageService.logActivity('CREATE_CRM_TASK', `Created follow-up task "${task.title}" for customer ID ${task.customerId}`, 'customer', task.customerId);
    return newTask;
  },

  updateTaskStatus: (taskId: string, status: CRMTask['status']): void => {
    const tasks = storageService.get<CRMTask[]>(storageService.KEYS.CRM_TASKS) || [];
    const updated = tasks.map(t => {
      if (t.taskId === taskId) {
        return {
          ...t,
          status,
          completedAt: status === 'DONE' ? new Date().toISOString() : undefined
        };
      }
      return t;
    });
    storageService.set(storageService.KEYS.CRM_TASKS, updated);
  },

  deleteTask: (taskId: string): void => {
    const tasks = storageService.get<CRMTask[]>(storageService.KEYS.CRM_TASKS) || [];
    const filtered = tasks.filter(t => t.taskId !== taskId);
    storageService.set(storageService.KEYS.CRM_TASKS, filtered);
  },

  // HEALTH SCORE FORMULA
  calculateHealthScore: (
    recencyDays: number,
    ordersCount: number,
    totalSpent: number,
    complaintsCount: number
  ): CustomerHealthScore => {
    // Recency Score (0-30 max weight)
    let recencyScore = 30;
    if (recencyDays > 120) recencyScore = 5;
    else if (recencyDays > 90) recencyScore = 10;
    else if (recencyDays > 60) recencyScore = 15;
    else if (recencyDays > 30) recencyScore = 22;

    // Frequency Score (0-25 max weight)
    let frequencyScore = Math.min(ordersCount * 3, 25);

    // Monetary Score (0-25 max weight)
    let monetaryScore = Math.min(Math.floor(totalSpent / 100), 25);

    // Engagement/Complaint penalty (0-20 max weight)
    let engagementScore = Math.max(20 - complaintsCount * 8, 0);

    const totalScore = recencyScore + frequencyScore + monetaryScore + engagementScore;
    
    let grade: CustomerHealthScore['grade'] = 'F';
    if (totalScore >= 85) grade = 'A';
    else if (totalScore >= 70) grade = 'B';
    else if (totalScore >= 50) grade = 'C';
    else if (totalScore >= 35) grade = 'D';

    return {
      customerId: '',
      score: totalScore,
      grade,
      recencyScore,
      frequencyScore,
      monetaryScore,
      engagementScore,
      calculatedAt: new Date().toISOString()
    };
  },

  // JOURNEY LOGGING
  getJourneyEvents: (customerId: string): CustomerJourneyEvent[] => {
    // Generate derived list of journey events
    const notes = crmService.getNotes(customerId);
    const orders = storageService.get<any[]>('demo_orders') || [];
    const customerOrders = orders.filter(o => o.customerId === customerId);
    
    const events: CustomerJourneyEvent[] = [];

    // Order purchase events
    customerOrders.forEach(o => {
      events.push({
        eventId: `evt-ord-${o.orderId}`,
        customerId,
        eventType: 'REPEAT_PURCHASE',
        description: `Completed order of ${o.items.length} item(s) totaling $${o.totalAmount.toFixed(2)}`,
        value: o.totalAmount,
        timestamp: o.orderDate
      });
    });

    // Notes events
    notes.forEach(n => {
      let eventType: CustomerJourneyEvent['eventType'] = 'REGISTRATION';
      if (n.type === 'COMPLAINT') eventType = 'COMPLAINT';
      if (n.type === 'SALES') eventType = 'CAMPAIGN_CLICK';

      events.push({
        eventId: `evt-note-${n.noteId}`,
        customerId,
        eventType,
        description: n.content,
        timestamp: n.createdAt
      });
    });

    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
};

export default crmService;
