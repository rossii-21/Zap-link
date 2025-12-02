'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { LayoutDashboard, Plus, Trash2, ExternalLink, Copy, Smartphone, BarChart3, LogOut, Loader2 } from 'lucide-react'

// Tipagem dos dados
type Link = {
  id: string
  title: string
  slug: string
  phone: string
  message: string
  clicks: number
  created_at: string
}

export default function Dashboard() {
  const router = useRouter()
  const [links, setLinks] = useState<Link[]>([])
  const [loading, setLoading] = useState(true)
  const [userEmail, setUserEmail] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Estados do Formulário
  const [newTitle, setNewTitle] = useState('')
  const [newSlug, setNewSlug] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newMessage, setNewMessage] = useState('')

  useEffect(() => {
    checkUser()
  }, [])

  async function checkUser() {
    setLoading(true)
    // 1. Verifica se tem usuário logado
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      router.push('/login') // Se não tiver, manda pro login
      return
    }

    setUserEmail(session.user.email || '')
    fetchLinks() // Se tiver, busca os links
  }

  async function fetchLinks() {
    // 1. Pega o usuário logado
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // 2. Busca APENAS os links desse usuário (.eq user_id)
    const { data } = await supabase
      .from('links')
      .select('*')
      .eq('user_id', user.id) // <--- O FILTRO IMPORTANTE ESTÁ AQUI
      .order('created_at', { ascending: false })
    
    if (data) setLinks(data)
    setLoading(false)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    
    // Pega o usuário atual para ser o "dono" do link
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('links')
      .insert([{
        title: newTitle,
        slug: newSlug,
        phone: newPhone,
        message: newMessage,
        user_id: user.id // <--- AQUI ESTÁ A MÁGICA
      }])
      .select()

    if (error) {
      alert('Erro: Talvez esse Link já exista!')
    } else if (data) {
      setLinks([data[0], ...links])
      setIsModalOpen(false)
      setNewTitle(''); setNewSlug(''); setNewPhone(''); setNewMessage('')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Tem certeza?')) return
    await supabase.from('links').delete().eq('id', id)
    setLinks(links.filter(link => link.id !== id))
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  function copyToClipboard(slug: string) {
    const url = `${window.location.origin}/${slug}`
    navigator.clipboard.writeText(url)
    alert('Link copiado!')
  }

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-green-600" size={40}/></div>

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-green-600">
            <Smartphone /> ZapLink
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 hidden md:inline">{userEmail}</span>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-500" title="Sair"><LogOut size={20} /></button>
          </div>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2"><LayoutDashboard className="text-slate-400" /> Meus Links</h1>
          <button onClick={() => setIsModalOpen(true)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow-lg shadow-green-600/20">
            <Plus size={18} /> Novo Link
          </button>
        </div>

        {links.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500 mb-4">Você não tem links criados nesta conta.</p>
            <button onClick={() => setIsModalOpen(true)} className="text-green-600 font-bold hover:underline">Criar agora</button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {links.map(link => (
              <div key={link.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg truncate pr-2">{link.title}</h3>
                  <div className="flex gap-1">
                    <button onClick={() => copyToClipboard(link.slug)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded"><Copy size={16} /></button>
                    <button onClick={() => handleDelete(link.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                  </div>
                </div>
                <div className="bg-slate-50 p-2 rounded border border-slate-100 mb-4 flex justify-between items-center">
                  <code className="text-xs text-slate-600 truncate">/{link.slug}</code>
                  <a href={`/${link.slug}`} target="_blank" className="text-slate-400 hover:text-green-600"><ExternalLink size={14} /></a>
                </div>
                <div className="flex items-center gap-1 text-sm text-slate-500">
                  <BarChart3 size={16} /><span className="font-bold text-slate-700">{link.clicks || 0}</span> cliques
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-4">Novo Link</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <input required className="w-full border rounded p-2" placeholder="Título" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
              <div className="flex"><span className="bg-slate-100 border border-r-0 rounded-l p-2 text-slate-500">/</span><input required className="w-full border rounded-r p-2" placeholder="slug" value={newSlug} onChange={e => setNewSlug(e.target.value)} /></div>
              <input required className="w-full border rounded p-2" placeholder="WhatsApp (55...)" value={newPhone} onChange={e => setNewPhone(e.target.value)} />
              <textarea className="w-full border rounded p-2 h-20" placeholder="Mensagem" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
              <div className="flex gap-2 pt-2"><button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 py-2 rounded">Cancelar</button><button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded">Criar</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}