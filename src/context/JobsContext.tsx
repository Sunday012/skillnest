import React, { createContext, useContext, useRef, useState } from 'react';
import { MOCK_JOBS } from '../constants/buyingData';
import type { JobItem, JobMilestone } from '../constants/buyingData';

export interface NewJobInput {
  title: string;
  category: string;
  description: string;
  experienceLevel: string;
  timeline: string;
  requiredSkills: string;
  locationPreference: string;
  remotePreference: JobItem['remotePreference'];
  milestones: JobMilestone[];
}

interface JobsContextValue {
  jobs: JobItem[];
  addJob: (input: NewJobInput, status: JobItem['status']) => JobItem;
  getJob: (id: string) => JobItem | undefined;
}

const JobsContext = createContext<JobsContextValue | undefined>(undefined);

export function JobsProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<JobItem[]>(MOCK_JOBS);
  const nextId = useRef(1);

  const addJob = (input: NewJobInput, status: JobItem['status']) => {
    const id = `JB-${Date.now()}-${nextId.current++}`;
    const job: JobItem = {
      ...input,
      id,
      metaCode: id,
      postedTime: status === 'Draft' ? 'Saved just now' : 'Posted just now',
      proposalsCount: 0,
      status,
      budget: input.milestones.reduce((total, milestone) => total + milestone.amount, 0),
      proposals: [],
    };
    setJobs(previous => [job, ...previous]);
    return job;
  };

  const getJob = (id: string) => jobs.find(job =>
    job.id.toLowerCase() === id.toLowerCase() ||
    job.metaCode.toLowerCase() === id.toLowerCase()
  );

  return (
    <JobsContext.Provider value={{ jobs, addJob, getJob }}>
      {children}
    </JobsContext.Provider>
  );
}

export function useJobs() {
  const context = useContext(JobsContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobsProvider');
  }
  return context;
}
