import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../../../api/axios'

const YourSubject = ({ title, type, _id }) => {
  const [chapter, setChapter] = useState(0)
  const [file, setFileCount] = useState(0)
  const navigate = useNavigate()
  const location = useLocation()
  const isTeacher = location.pathname.startsWith('/teacher')

  useEffect(() => {
    if (!_id) return
    const fetchCounts = async () => {
      try {
        const [chapterRes, materialRes] = await Promise.allSettled([
          api.get(`/api/chapter/getchapter/${_id}`, { withCredentials: true }),
          api.get('/api/material/materials', { params: { subjectId: _id }, withCredentials: true }),
        ])
        if (chapterRes.status === 'fulfilled') {
          setChapter(chapterRes.value.data?.totalChapter ?? (chapterRes.value.data?.chapter?.length || 0))
        }
        if (materialRes.status === 'fulfilled') {
          setFileCount(
            materialRes.value.data.totalMaterial ??
              (materialRes.value.data.materials?.length || materialRes.value.data?.length || 0)
          )
        }
      } catch (err) {
        console.error('Subject card fetch error:', err)
      }
    }
    fetchCounts()
  }, [_id])

  const handleClick = () => {
    navigate(`${isTeacher ? '/teacher' : '/student'}/subjects/${_id}`)
  }

  return (
    <section onClick={handleClick} className="cursor-pointer group">
      <div className="bg-white border border-line rounded-2xl p-4 hover:-translate-y-0.5 hover:border-violet/40 transition-all duration-200">
        <h1 className="font-semibold font-display text-base text-ink group-hover:text-violet transition-colors truncate">
          {title}
        </h1>
        <p className="text-ink-soft text-xs mt-1 font-sans">
          {chapter} {chapter === 1 ? 'Chapter' : 'Chapters'} · {file} {file === 1 ? 'File' : 'Files'}
        </p>
        <span
          className={`inline-block mt-3 px-2.5 py-0.5 text-[11px] rounded-full font-semibold font-sans ${
            type === 'joined' ? 'bg-coral/10 text-coral' : 'bg-violet/10 text-violet'
          }`}
        >
          {type === 'joined' ? (isTeacher ? 'Class Subject' : 'Joined Class') : 'My Subject'}
        </span>
      </div>
    </section>
  )
}

export default YourSubject
