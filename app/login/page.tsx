'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Lock, Mail, Loader2 } from 'lucide-react'

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false) // Alternar entre Login e Cadastro

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    if (isSignUp) {
      // Tentar Cadastrar
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })
      if (error) alert(error.message)
      else alert('Verifique seu e-mail para confirmar o cadastro!')
    } else {
      // Tentar Logar
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) alert('Erro ao entrar: ' + error.message)
      else router.push('/') // Manda para o Dashboard
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-slate-100">
        <div className="text-center mb-8">
          <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
            <Lock size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            {isSignUp ? 'Criar Conta' : 'Acesse sua Conta'}
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Gerencie seus links de WhatsApp inteligentes
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
              <input 
                type="email" 
                required 
                className="w-full border border-slate-300 rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
              <input 
                type="password" 
                required 
                className="w-full border border-slate-300 rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="******"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="animate-spin" size={18} />}
            {isSignUp ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-green-600 hover:underline font-medium"
          >
            {isSignUp ? 'Já tem conta? Faça Login' : 'Não tem conta? Cadastre-se'}
          </button>
        </div>
      </div>
    </div>
  )
}