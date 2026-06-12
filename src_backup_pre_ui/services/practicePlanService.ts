import { collection, doc, getDocs, getDoc, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { AcademyPracticePlan, PracticePlanFeedback, PracticePlanSection } from '../types';

import { addDoc, updateDoc, deleteDoc } from '../utils/audit';

export const practicePlanCollection = 'academyPracticePlans';

export const PracticePlanService = {
  // 1. Create a new practice plan (Draft)
  async createPlan(data: Omit<AcademyPracticePlan, 'id' | 'status' | 'feedback' | 'createdAt' | 'updatedAt' | 'uid'> & { customerId?: string }, uid: string) {
    if (!data.coachId || !data.teamId || !data.sessionDate) {
      throw new Error('Coach, Team, and Session Date are required.');
    }

    const payload = {
      ...data,
      status: 'draft',
      feedback: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      uid
    };

    const docRef = await addDoc(collection(db, practicePlanCollection), payload);
    return docRef.id;
  },

  // 2. Submit a plan (Draft/Returned -> Submitted)
  async submitPlan(planId: string, currentStatus: string) {
    if (currentStatus !== 'draft' && currentStatus !== 'returned') {
      throw new Error('Only draft or returned plans can be submitted.');
    }

    await updateDoc(doc(db, practicePlanCollection, planId), {
      status: 'submitted',
      updatedAt: serverTimestamp()
    });
  },

  // 3. Mark plan as under review (Submitted -> Under Review)
  async startReview(planId: string, currentStatus: string) {
    if (currentStatus !== 'submitted') {
      throw new Error('Only submitted plans can be reviewed.');
    }

    await updateDoc(doc(db, practicePlanCollection, planId), {
      status: 'under_review',
      updatedAt: serverTimestamp()
    });
  },

  // 4. Approve plan (Under Review -> Approved)
  async approvePlan(planId: string, currentStatus: string, reviewerId: string, comment?: string, linkedFiles?: string[]) {
    if (currentStatus !== 'under_review' && currentStatus !== 'submitted') {
      throw new Error('Plan must be under review or submitted to be approved.');
    }

    const feedbackEntry = comment ? {
      id: crypto.randomUUID(),
      reviewerId,
      comment,
      createdAt: new Date().toISOString(),
      statusChangedTo: 'approved', linkedFiles: linkedFiles || []
    } : null;

    const updateData: any = {
      status: 'approved',
      updatedAt: serverTimestamp()
    };

    // If there is existing feedback we need to append it. Normally handled via arrayUnion but doing it locally
    // UI layer will fetch current feedback and append or we can do a transaction.
    // For simplicity, we just return the payload structure needed
    return { updateData, feedbackEntry };
  },

  // 5. Return plan (Under Review -> Returned)
  async returnPlan(planId: string, currentStatus: string, reviewerId: string, comment: string, linkedFiles?: string[]) {
    if (currentStatus !== 'under_review' && currentStatus !== 'submitted') {
      throw new Error('Plan must be under review or submitted to be returned.');
    }
    if (!comment.trim()) {
      throw new Error('A comment is required when returning a plan.');
    }

    const feedbackEntry = {
      id: crypto.randomUUID(),
      reviewerId,
      comment,
      createdAt: new Date().toISOString(),
      statusChangedTo: 'returned', linkedFiles: linkedFiles || []
    };

    const updateData: any = {
      status: 'returned',
      updatedAt: serverTimestamp()
    };

    return { updateData, feedbackEntry };
  },

  // 6. Delete a plan
  async deletePlan(planId: string, currentStatus: string) {
    if (currentStatus !== 'draft' && currentStatus !== 'rejected') {
      throw new Error('Only draft or rejected plans can be deleted.');
    }
    await deleteDoc(doc(db, practicePlanCollection, planId));
  },

  // 7. Reject plan (Under Review -> Rejected)
  async rejectPlan(planId: string, currentStatus: string, reviewerId: string, comment: string, linkedFiles?: string[]) {
    if (currentStatus !== 'under_review' && currentStatus !== 'submitted') {
      throw new Error('Plan must be under review or submitted to be rejected.');
    }
    if (!comment.trim()) {
      throw new Error('A comment is required when rejecting a plan.');
    }

    const feedbackEntry = {
      id: crypto.randomUUID(),
      reviewerId,
      comment,
      createdAt: new Date().toISOString(),
      statusChangedTo: 'rejected', linkedFiles: linkedFiles || []
    };

    const updateData: any = {
      status: 'rejected',
      updatedAt: serverTimestamp()
    };

    return { updateData, feedbackEntry };
  },

  // 8. Duplicate a plan
  async duplicatePlan(plan: AcademyPracticePlan, uid: string) {
    const payload = {
      teamId: plan.teamId,
      customerId: plan.customerId,
      sessionDate: new Date().toISOString().split('T')[0], // Reset to today
      objective: `Copy of ${plan.objective}`,
      duration: plan.duration,
      sections: plan.sections.map(s => ({ ...s })), // Deep copy sections
      notes: plan.notes,
      coachId: plan.coachId,
      status: 'draft',
      feedback: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      uid
    };

    const docRef = await addDoc(collection(db, practicePlanCollection), payload);
    return docRef.id;
  }
};
