import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Button from "../components/common/Button";
import JobSearchBar from "../components/jobs/JobSearchBar";
import JobCard from "../components/jobs/JobCard";
import EasyApplyModal from "../components/jobs/EasyApplyModal";
import MessageRequestModal from "../components/jobs/MessageRequestModal";
import PostJobModal from "../components/jobs/PostJobModal";
import { jobsApi } from "../api/jobs";

export default function JobsPage() {
  const [filters, setFilters] = useState({ page: 1, pageSize: 10 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyJob, setApplyJob] = useState(null);
  const [messageJob, setMessageJob] = useState(null);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    setLoading(true);
    jobsApi
      .list(filters)
      .then(setData)
      .finally(() => setLoading(false));
  }, [filters]);

  function handleJobCreated(job) {
    setData((prev) => (prev ? { ...prev, data: [job, ...prev.data] } : prev));
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Jobs</h1>
        <Button size="sm" onClick={() => setIsPosting(true)}>
          <Plus size={16} /> Post
        </Button>
      </div>

      <JobSearchBar filters={filters} onChange={setFilters} />

      {loading && <p className="text-center text-sm text-ink/40">Loading jobs...</p>}
      {!loading && data?.data.length === 0 && (
        <p className="text-center text-sm text-ink/40">No jobs match your filters.</p>
      )}

      <div className="flex flex-col gap-3">
        {data?.data.map((job) => (
          <JobCard key={job._id} job={job} onEasyApply={setApplyJob} onMessageRequest={setMessageJob} />
        ))}
      </div>

      {data && data.pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 py-2">
          <Button
            variant="outline"
            size="sm"
            disabled={(filters.page || 1) <= 1}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))}
          >
            Previous
          </Button>
          <span className="flex items-center px-2 text-sm text-ink/50">
            Page {data.pagination.page} of {data.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={(filters.page || 1) >= data.pagination.totalPages}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
          >
            Next
          </Button>
        </div>
      )}

      <EasyApplyModal job={applyJob} onClose={() => setApplyJob(null)} />
      <MessageRequestModal job={messageJob} onClose={() => setMessageJob(null)} />
      <PostJobModal isOpen={isPosting} onClose={() => setIsPosting(false)} onCreated={handleJobCreated} />
    </div>
  );
}
