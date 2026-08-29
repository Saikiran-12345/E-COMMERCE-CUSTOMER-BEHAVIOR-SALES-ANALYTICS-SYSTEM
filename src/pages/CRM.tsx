import React, { useState, useEffect } from 'react';
import { Users, FileText, CheckSquare, ShieldAlert, Calendar, Plus, Trash2, Pin, UserCheck } from 'lucide-react';
import { storageService } from '../services/storageService';
import { crmService } from '../services/crmService';
import Timeline from '../components/common/Timeline';
import type { Customer, CRMNote, CRMTask, CRMNoteType, CRMTaskPriority } from '../types';

export const CRM: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [notes, setNotes] = useState<CRMNote[]>([]);
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [journeyEvents, setJourneyEvents] = useState<any[]>([]);
  
  // Note Form State
  const [noteType, setNoteType] = useState<CRMNoteType>('GENERAL');
  const [noteContent, setNoteContent] = useState('');
  
  // Task Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<CRMTaskPriority>('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Loaded customer details
  const activeCustomer = customers.find(c => c.customerId === selectedCustomerId);

  useEffect(() => {
    const data = storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];
    setCustomers(data);
    if (data.length > 0) {
      setSelectedCustomerId(data[0].customerId);
    }
  }, []);

  useEffect(() => {
    if (!selectedCustomerId) return;
    setNotes(crmService.getNotes(selectedCustomerId));
    setTasks(crmService.getTasks(selectedCustomerId));
    
    // Build journey events
    const rawEvents = crmService.getJourneyEvents(selectedCustomerId);
    const mappedEvents = rawEvents.map(evt => {
      let color = '#3b82f6'; // blue
      if (evt.eventType === 'COMPLAINT') color = '#ef4444'; // red
      if (evt.eventType === 'REPEAT_PURCHASE') color = '#10b981'; // green
      if (evt.eventType === 'CAMPAIGN_CLICK') color = '#f59e0b'; // orange

      return {
        id: evt.eventId,
        title: evt.eventType.replace('_', ' '),
        description: evt.description,
        timestamp: evt.timestamp,
        color
      };
    });
    setJourneyEvents(mappedEvents);
  }, [selectedCustomerId]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim() || !selectedCustomerId) return;

    crmService.addNote({
      customerId: selectedCustomerId,
      type: noteType,
      content: noteContent,
      createdBy: 'admin@example.com',
      isPinned: false
    });

    setNoteContent('');
    setNotes(crmService.getNotes(selectedCustomerId));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedCustomerId) return;

    crmService.addTask({
      customerId: selectedCustomerId,
      title: taskTitle,
      description: taskDesc,
      priority: taskPriority,
      dueDate: taskDueDate || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16),
      createdBy: 'admin@example.com'
    });

    setTaskTitle('');
    setTaskDesc('');
    setTaskDueDate('');
    setTasks(crmService.getTasks(selectedCustomerId));
  };

  const handleToggleTask = (taskId: string, currentStatus: CRMTask['status']) => {
    const nextStatus: CRMTask['status'] = currentStatus === 'DONE' ? 'TODO' : 'DONE';
    crmService.updateTaskStatus(taskId, nextStatus);
    setTasks(crmService.getTasks(selectedCustomerId));
  };

  const handleDeleteNote = (noteId: string) => {
    crmService.deleteNote(noteId);
    setNotes(crmService.getNotes(selectedCustomerId));
  };

  const handlePinNote = (noteId: string) => {
    crmService.togglePinNote(noteId);
    setNotes(crmService.getNotes(selectedCustomerId));
  };

  // Derived health metrics
  const healthScore = activeCustomer ? crmService.calculateHealthScore(
    Math.floor((Date.now() - new Date(activeCustomer.lastPurchaseDate).getTime()) / (1000 * 60 * 60 * 24)),
    activeCustomer.totalOrders,
    activeCustomer.totalSpending,
    notes.filter(n => n.type === 'COMPLAINT').length
  ) : null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users size={26} color="#4f46e5" />
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
            Customer Relationship Management
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted, #64748b)' }}>Active Profile:</label>
          <select
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color, #cbd5e1)',
              fontSize: '0.875rem',
              fontWeight: 500,
              backgroundColor: 'var(--card-bg, #ffffff)',
              color: 'var(--text-main, #334155)'
            }}
          >
            {customers.map(c => (
              <option key={c.customerId} value={c.customerId}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {activeCustomer && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* LEFT COLUMN: Customer Summary & Health Score */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Quick Profile Summary Card */}
            <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <UserCheck size={18} color="#4f46e5" /> Profile Overview
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted, #64748b)' }}>Name:</span><span style={{ fontWeight: 600 }}>{activeCustomer.name}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted, #64748b)' }}>Email:</span><span>{activeCustomer.email}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted, #64748b)' }}>Total Spending:</span><span style={{ fontWeight: 600 }}>${activeCustomer.totalSpending.toFixed(2)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted, #64748b)' }}>Total Orders:</span><span>{activeCustomer.totalOrders}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted, #64748b)' }}>Segment Tier:</span>
                  <span style={{
                    backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700
                  }}>{activeCustomer.segment}</span>
                </div>
              </div>
            </div>

            {/* Customer Health Score Indicator */}
            {healthScore && (
              <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}>
                  <ShieldAlert size={18} color="#4f46e5" /> Health Index
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{
                    width: '80px', height: '80px', borderRadius: '50%',
                    backgroundColor: healthScore.score >= 70 ? '#dcfce7' : healthScore.score >= 50 ? '#fef3c7' : '#fee2e2',
                    color: healthScore.score >= 70 ? '#15803d' : healthScore.score >= 50 ? '#b45309' : '#b91c1c',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800
                  }}>
                    {healthScore.grade}
                  </div>
                  <span style={{ fontSize: '1rem', fontWeight: 700 }}>Score: {healthScore.score} / 100</span>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', margin: 0 }}>
                    Computed based on activity recency, frequency, spending value, and complaints logs.
                  </p>
                </div>
              </div>
            )}

            {/* Customer Journey Timeline */}
            <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Calendar size={18} color="#4f46e5" /> Customer Journey
              </h2>
              <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                <Timeline events={journeyEvents} />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Notes & Tasks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Notes Section */}
            <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FileText size={18} color="#4f46e5" /> Client Notes Log
              </h2>
              
              {/* Add Note Form */}
              <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select
                    value={noteType}
                    onChange={(e) => setNoteType(e.target.value as CRMNoteType)}
                    style={{
                      padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                      fontSize: '0.8rem', backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                    }}
                  >
                    <option value="GENERAL">General</option>
                    <option value="COMPLAINT">Complaint</option>
                    <option value="COMPLIMENT">Compliment</option>
                    <option value="FOLLOW_UP">Follow Up</option>
                    <option value="SALES">Sales Pitch</option>
                    <option value="SUPPORT">Support</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Type notes content here..."
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    style={{
                      flex: 1, padding: '0.4rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                      fontSize: '0.85rem', backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '6px',
                      padding: '0.4rem 0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem'
                    }}
                  >
                    <Plus size={14} /> Add Note
                  </button>
                </div>
              </form>

              {/* Notes List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto' }}>
                {notes.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', textAlign: 'center', margin: '1rem 0' }}>No notes yet.</p>
                ) : (
                  notes.map(note => (
                    <div key={note.noteId} style={{
                      border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '8px', padding: '0.75rem',
                      backgroundColor: note.isPinned ? 'var(--bg-main, #f8fafc)' : 'transparent',
                      display: 'flex', flexDirection: 'column', gap: '0.25rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{
                          fontSize: '0.7rem', fontWeight: 700, padding: '0.1rem 0.4rem', borderRadius: '4px',
                          backgroundColor: note.type === 'COMPLAINT' ? '#fee2e2' : note.type === 'COMPLIMENT' ? '#dcfce7' : '#e0f2fe',
                          color: note.type === 'COMPLAINT' ? '#b91c1c' : note.type === 'COMPLIMENT' ? '#15803d' : '#0369a1'
                        }}>{note.type}</span>
                        <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                          <button onClick={() => handlePinNote(note.noteId)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: note.isPinned ? '#4f46e5' : '#94a3b8' }}>
                            <Pin size={14} />
                          </button>
                          <button onClick={() => handleDeleteNote(note.noteId)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-main, #334155)', margin: 0 }}>{note.content}</p>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #64748b)', textAlign: 'right' }}>{new Date(note.createdAt).toLocaleString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Tasks Section */}
            <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckSquare size={18} color="#4f46e5" /> Follow-Up Tasks
              </h2>

              {/* Add Task Form */}
              <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Task subject..."
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    required
                    style={{
                      padding: '0.4rem 0.5rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                      fontSize: '0.8rem', backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                    }}
                  />
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as CRMTaskPriority)}
                    style={{
                      padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                      fontSize: '0.8rem', backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                    }}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                  <input
                    type="datetime-local"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    style={{
                      padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                      fontSize: '0.8rem', backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                    }}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Task detailed descriptions..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  style={{
                    padding: '0.4rem 0.5rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                    fontSize: '0.8rem', backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '6px',
                    padding: '0.45rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600
                  }}
                >
                  Create Task Action Item
                </button>
              </form>

              {/* Tasks List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
                {tasks.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', textAlign: 'center', margin: '1rem 0' }}>No pending tasks.</p>
                ) : (
                  tasks.map(task => (
                    <div key={task.taskId} style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem', border: '1px solid var(--border-color, #e2e8f0)',
                      borderRadius: '8px', padding: '0.6rem 0.75rem', backgroundColor: task.status === 'DONE' ? 'var(--bg-main, #f8fafc)' : 'transparent'
                    }}>
                      <input
                        type="checkbox"
                        checked={task.status === 'DONE'}
                        onChange={() => handleToggleTask(task.taskId, task.status)}
                        style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, textDecoration: task.status === 'DONE' ? 'line-through' : 'none' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>{task.title}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)' }}>{task.description}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #64748b)' }}>Due: {new Date(task.dueDate).toLocaleString()}</span>
                      </div>
                      <span style={{
                        fontSize: '0.65rem', fontWeight: 700, padding: '0.1rem 0.35rem', borderRadius: '4px',
                        backgroundColor: task.priority === 'URGENT' ? '#fee2e2' : task.priority === 'HIGH' ? '#ffedd5' : '#f1f5f9',
                        color: task.priority === 'URGENT' ? '#b91c1c' : task.priority === 'HIGH' ? '#c2410c' : '#475569'
                      }}>{task.priority}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRM;
