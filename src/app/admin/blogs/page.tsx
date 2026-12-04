import { BlogsManager } from '@/components/admin/BlogsManager';

export default function AdminBlogsPage() {
  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Blog Posts</h1>
      </div>
      <BlogsManager />
    </>
  );
}
