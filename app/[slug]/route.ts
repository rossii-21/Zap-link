import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  // 1. Busca o link (Leitura Pública)
  const { data: link, error } = await supabase
    .from('links')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error || !link) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // 2. Registra o histórico (Insert é permitido)
  const userAgent = request.headers.get('user-agent') || 'unknown'
  const referer = request.headers.get('referer') || 'direto'
  
  await supabase.from('clicks').insert({
    link_id: link.id,
    user_agent: userAgent,
    referer: referer
  })

  // 3. Incrementa o contador usando a FUNÇÃO SEGURA (RPC)
  // Isso resolve o problema de permissão
  await supabase.rpc('incrementar_clique', { link_id: link.id })

  // 4. Redireciona
  const cleanPhone = link.phone.replace(/\D/g, '')
  const message = encodeURIComponent(link.message || '')
  
  return NextResponse.redirect(`https://wa.me/${cleanPhone}?text=${message}`)
}