import { useState } from 'react'
import { MessageCircle, Plus, Send } from 'lucide-react'
import { EmptyState, Field, Modal, PageTitle, Panel, RecordForm, initials, newId, useSteps, useToast } from '../components/ui'
import { useHostel } from '../context/HostelContext'
import { when } from '../lib/dates'

export default function ForumPage() {
  const { user, posts, save } = useHostel()
  const [open, setOpen] = useState(false)
  const [postId, setPostId] = useState<string | null>(null)
  const { flash, toast } = useToast()
  const { visible, more } = useSteps(posts, 10)
  const post = posts.find((item) => item.id === postId)

  return (
    <>
      <PageTitle eyebrow="YOUR COMMUNITY" title="Student forum" description="Ask a question, share an idea or say hello." action={<button className="primary-btn" onClick={() => setOpen(true)}><Plus size={17} /> Start a discussion</button>} />
      <div className="forum-layout">
        <div className="forum-main">
          {visible.map((item) => (
            <article className="forum-card" key={item.id}>
              <div className="forum-avatar">{initials(item.author)}</div>
              <div className="forum-post-body">
                <div className="forum-meta"><strong>{item.author}</strong><span>·</span><span>{when(item.createdAt)}</span><span className="forum-category">{item.category}</span></div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <button className="comment-link" onClick={() => setPostId(item.id)}><MessageCircle size={15} /> {item.replies.length === 0 ? 'Reply' : `${item.replies.length} ${item.replies.length === 1 ? 'reply' : 'replies'}`}</button>
              </div>
            </article>
          ))}
          {more}
        </div>
        <aside className="forum-aside">
          <Panel title="Forum rules"><div className="guideline-list"><p>Be kind. This is a shared home.</p><p>Do not post phone numbers or room keys.</p><p>For urgent help, go to your warden.</p></div></Panel>
        </aside>
      </div>
      {open && user && (
        <Modal title="Start a discussion" close={() => setOpen(false)}>
          <RecordForm submitLabel={<>Post <Send size={15} /></>} onSave={async (value) => {
            await save('posts', { id: newId('F'), author: user.name, category: value('category'), title: value('title'), body: value('body'), createdAt: new Date().toISOString(), replies: [] })
            setOpen(false)
            flash('Your discussion is in the forum.')
          }}>
            <Field label="Category"><select name="category"><option>General Discussion</option><option>Food</option><option>Facilities</option><option>Suggestions</option></select></Field>
            <Field label="Title"><input name="title" required minLength={4} maxLength={120} /></Field>
            <Field label="Message"><textarea name="body" rows={4} required minLength={10} maxLength={1000} /></Field>
          </RecordForm>
        </Modal>
      )}
      {post && (
        <Modal title={post.title} close={() => setPostId(null)}>
          <div className="reply-list">
            {post.replies.map((reply, index) => <p key={index}>{reply}</p>)}
            {post.replies.length === 0 && <EmptyState text="Write the first reply." />}
          </div>
          <RecordForm key={post.replies.length} submitLabel={<>Post reply <Send size={15} /></>} onSave={async (value) => {
            await save('posts', { ...post, replies: [...post.replies, value('reply')] })
            flash('Your reply is in the discussion.')
          }}>
            <Field label="Add a reply"><textarea name="reply" rows={3} required minLength={2} maxLength={500} /></Field>
          </RecordForm>
        </Modal>
      )}
      {toast}
    </>
  )
}
