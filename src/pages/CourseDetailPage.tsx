import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  PlayCircle,
  ShoppingBag,
  User,
} from 'lucide-react';
import { getProductImageUrl, supabase } from '@/src/lib/supabase';
import { formatBRL, isSafeHttpUrl } from '@/src/lib/format';
import { useCart } from '@/src/hooks/useCart';
import { useToast } from '@/src/hooks/useToast';
import type { CourseDetail, CourseLesson, CourseModule } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { EmptyState, ErrorState, ListSkeleton } from '@/src/components/StateBlocks';

function getEmbedUrl(rawUrl: string | null | undefined): {
  type: 'iframe' | 'external' | 'none';
  src: string | null;
} {
  if (!rawUrl || !isSafeHttpUrl(rawUrl)) return { type: 'none', src: null };
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
        return {
          type: 'iframe',
          src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
        };
      }
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.replace('/embed/', '').split('/')[0];
        if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
          return {
            type: 'iframe',
            src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
          };
        }
      }
      const v = parsed.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{6,20}$/.test(v)) {
        return {
          type: 'iframe',
          src: `https://www.youtube-nocookie.com/embed/${v}?rel=0`,
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com') {
      const match = parsed.pathname.match(/\/(\d+)/);
      if (match?.[1]) {
        return {
          type: 'iframe',
          src: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
    }
    if (host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/video\/(\d+)/);
      if (match?.[1]) {
        return {
          type: 'iframe',
          src: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
    }

    return { type: 'external', src: rawUrl };
  } catch {
    return { type: 'none', src: null };
  }
}

function isLessonDone(lesson: CourseLesson): boolean {
  return Boolean(lesson.completed || lesson.is_completed || lesson.done);
}

function formatDuration(lesson: CourseLesson): string | null {
  if (typeof lesson.duration === 'string' && lesson.duration.trim()) {
    return lesson.duration.trim();
  }
  if (typeof lesson.duration_minutes === 'number' && lesson.duration_minutes > 0) {
    return `${lesson.duration_minutes} min`;
  }
  if (typeof lesson.duration_seconds === 'number' && lesson.duration_seconds > 0) {
    const mins = Math.max(1, Math.round(lesson.duration_seconds / 60));
    return `${mins} min`;
  }
  if (typeof lesson.duration === 'number' && lesson.duration > 0) {
    return `${lesson.duration} min`;
  }
  return null;
}

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const toast = useToast();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [completingLessonId, setCompletingLessonId] = useState<string | null>(null);
  const [openingMaterial, setOpeningMaterial] = useState(false);
  const [materialSignedUrl, setMaterialSignedUrl] = useState<string | null>(null);

  const loadCourse = useCallback(async () => {
    if (!supabase || !courseId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.rpc('get_course', {
        p_course_id: courseId,
      });

      if (error || !data) {
        setErrorMsg(error?.message || 'Não foi possível carregar o curso.');
        return;
      }

      const row = (Array.isArray(data) ? data[0] : data) as CourseDetail;
      const normalizedModules: CourseModule[] = Array.isArray(row?.modules)
        ? row.modules.map((m) => ({
            ...m,
            lessons: Array.isArray(m.lessons) ? m.lessons : [],
          }))
        : [];

      const normalizedCourse: CourseDetail = {
        ...row,
        modules: normalizedModules,
      };
      setCourse(normalizedCourse);

      // Expand first module by default
      if (normalizedModules.length > 0) {
        setExpandedModules((prev) =>
          Object.keys(prev).length > 0 ? prev : { [normalizedModules[0].id]: true }
        );
      }

      // Select first available lesson if none selected yet
      setSelectedLessonId((prev) => {
        if (prev) return prev;
        const all = normalizedModules.flatMap((m) => m.lessons);
        const firstPlayable = all.find((l) => Boolean(l.video_url));
        return firstPlayable?.id ?? all[0]?.id ?? null;
      });
    } catch {
      setErrorMsg('Não foi possível carregar os dados do curso.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const allLessons = useMemo(
    () => course?.modules.flatMap((m) => m.lessons) ?? [],
    [course]
  );

  const selectedLesson = useMemo(
    () => allLessons.find((l) => l.id === selectedLessonId) ?? null,
    [allLessons, selectedLessonId]
  );

  // Generate signed URL when lesson with material_url changes
  useEffect(() => {
    let active = true;
    setMaterialSignedUrl(null);

    const rawMat = selectedLesson?.material_url?.trim();
    if (!rawMat || !supabase) return;

    if (isSafeHttpUrl(rawMat)) {
      setMaterialSignedUrl(rawMat);
      return;
    }

    setOpeningMaterial(true);
    const cleanPath = rawMat.replace(/^\/+/, '').replace(/^course-materials\//, '');
    supabase.storage
      .from('course-materials')
      .createSignedUrl(cleanPath, 3600)
      .then(({ data }) => {
        if (!active) return;
        if (data?.signedUrl && isSafeHttpUrl(data.signedUrl)) {
          setMaterialSignedUrl(data.signedUrl);
        }
      })
      .finally(() => {
        if (active) setOpeningMaterial(false);
      });

    return () => {
      active = false;
    };
  }, [selectedLesson?.id, selectedLesson?.material_url]);

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleCompleteLesson = async (lesson: CourseLesson) => {
    if (!supabase) return;
    setCompletingLessonId(lesson.id);
    try {
      const { error } = await supabase.rpc('complete_lesson', {
        p_lesson_id: lesson.id,
      });
      if (error) {
        toast.error(error.message || 'Não foi possível concluir esta aula.');
        return;
      }

      toast.success('Aula marcada como concluída!');
      await loadCourse();
    } catch {
      toast.error('Erro ao registrar conclusão da aula.');
    } finally {
      setCompletingLessonId(null);
    }
  };

  const handleBuyCourse = () => {
    if (!course?.product_id) {
      toast.error('Produto do curso indisponível no momento.');
      return;
    }
    addItem(course.product_id, 1);
    toast.success(`"${course.title}" adicionado ao carrinho.`);
    navigate('/checkout');
  };

  const totalLessons = course?.lessons_total ?? allLessons.length;
  const doneLessons =
    course?.lessons_done ?? allLessons.filter((l) => isLessonDone(l)).length;
  const progressPct =
    totalLessons > 0
      ? Math.max(0, Math.min(100, Math.round((doneLessons / totalLessons) * 100)))
      : 0;

  const isCourseLocked = course?.unlocked === false;
  const showTierLock =
    isCourseLocked &&
    (course?.lock_reason === 'nivel' || course?.lock_reason === 'nivel_ou_compra');
  const showPurchaseLock =
    isCourseLocked &&
    (course?.lock_reason === 'compra' || course?.lock_reason === 'nivel_ou_compra');

  const coverUrl = getProductImageUrl(course?.cover_url);
  const embed = getEmbedUrl(selectedLesson?.video_url);

  return (
    <AppShell title={course?.title || 'Curso'} showBack>
      {loading ? (
        <ListSkeleton count={4} />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={loadCourse} />
      ) : !course ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6 stroke-[1.5]" />}
          title="Curso não encontrado"
          description="Este curso pode não estar mais disponível."
          action={
            <Link
              to="/academy"
              className="inline-flex rounded-xl bg-[#163A2B] px-5 py-2.5 text-xs font-semibold text-[#FBF8F2]"
            >
              Voltar para Academy
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {/* Player da aula selecionada */}
          {selectedLesson && (
            <section className="hayye-card overflow-hidden">
              <div className="relative aspect-video w-full bg-[#163A2B]">
                {!selectedLesson.video_url ? (
                  <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#FBF8F2]">
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBF8F2]/12 text-[#D9B872]">
                      <Lock className="h-6 w-6" />
                    </div>
                    <p className="font-serif-display text-xl font-semibold">
                      Aula bloqueada
                    </p>
                    <p className="mt-1 text-xs text-[#FBF8F2]/80">
                      Desbloqueie o curso para assistir a esta aula completa.
                    </p>
                  </div>
                ) : embed.type === 'iframe' && embed.src ? (
                  <iframe
                    src={embed.src}
                    title={selectedLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : embed.type === 'external' && embed.src ? (
                  <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#FBF8F2]">
                    <PlayCircle className="mb-2 h-10 w-10 text-[#D9B872] stroke-[1.5]" />
                    <p className="text-xs text-[#FBF8F2]/85 mb-3">
                      Este vídeo é reproduzido em uma página externa.
                    </p>
                    <a
                      href={embed.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hayye-btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Assistir aula
                    </a>
                  </div>
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#FBF8F2]/80 text-xs">
                    Vídeo indisponível.
                  </div>
                )}
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {selectedLesson.is_preview && (
                      <span className="rounded-lg bg-[#D9B872]/25 px-2 py-0.5 font-semibold text-[#7D5B1C]">
                        Amostra grátis
                      </span>
                    )}
                    {isLessonDone(selectedLesson) && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">
                        <CheckCircle2 className="h-3 w-3" />
                        Concluída
                      </span>
                    )}
                    {formatDuration(selectedLesson) && (
                      <span className="inline-flex items-center gap-1 text-[#24533F] tabular-nums">
                        <Clock className="h-3 w-3" />
                        {formatDuration(selectedLesson)}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 font-serif-display text-2xl font-semibold leading-tight text-[#163A2B]">
                    {selectedLesson.title}
                  </h2>
                  {selectedLesson.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[#24533F]">
                      {selectedLesson.description}
                    </p>
                  )}
                </div>

                {/* Action buttons: Mark complete & Material de apoio */}
                <div className="flex flex-col gap-2">
                  {selectedLesson.video_url && !isLessonDone(selectedLesson) && (
                    <button
                      type="button"
                      disabled={completingLessonId === selectedLesson.id}
                      onClick={() => handleCompleteLesson(selectedLesson)}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#163A2B] text-xs font-semibold text-[#FBF8F2] transition hover:bg-[#24533F] active:scale-[0.98] disabled:opacity-60"
                    >
                      {completingLessonId === selectedLesson.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Salvando...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#D9B872]" />
                          Marcar como concluída
                        </>
                      )}
                    </button>
                  )}

                  {selectedLesson.material_url && (
                    materialSignedUrl ? (
                      <a
                        href={materialSignedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#163A2B]/20 bg-[#FBF8F2] text-xs font-semibold text-[#163A2B] transition hover:bg-[#163A2B]/5"
                      >
                        <FileText className="h-4 w-4 text-[#B98E45]" />
                        Material de apoio
                        <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] text-xs font-semibold text-[#24533F]/75"
                      >
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {openingMaterial ? 'Preparando material...' : 'Material indisponível'}
                      </button>
                    )
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Header info: descrição, professor, progresso */}
          <section className="hayye-card p-5 space-y-3.5">
            {!selectedLesson && coverUrl && (
              <img
                src={coverUrl}
                alt={course.title}
                referrerPolicy="no-referrer"
                className="h-40 w-full rounded-2xl object-cover"
              />
            )}

            <div>
              {course.category && (
                <p className="text-[11px] font-semibold text-[#B98E45]">{course.category}</p>
              )}
              <h1 className="mt-0.5 font-serif-display text-3xl font-semibold leading-tight text-[#163A2B]">
                {course.title}
              </h1>
              {course.instructor_name && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#24533F]">
                  <User className="h-3.5 w-3.5 text-[#C9A35A]" />
                  {course.instructor_name}
                </p>
              )}
              {(course.description || course.subtitle) && (
                <p className="mt-2.5 text-sm leading-relaxed text-[#24533F] whitespace-pre-line">
                  {course.description || course.subtitle}
                </p>
              )}
            </div>

            <div className="space-y-1.5 border-t border-[#163A2B]/10 pt-3">
              <div className="flex items-center justify-between text-xs text-[#24533F] tabular-nums">
                <span>
                  {doneLessons} de {totalLessons} concluídas
                </span>
                <span className="font-bold text-[#163A2B]">{progressPct}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#163A2B]/10">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    background: 'linear-gradient(90deg, #D9B872 0%, #B98E45 100%)',
                  }}
                />
              </div>
            </div>

            {/* Lock actions if locked */}
            {isCourseLocked && (showTierLock || showPurchaseLock) && (
              <div className="space-y-2.5 border-t border-[#163A2B]/10 pt-3">
                {showTierLock && (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FBF8F2] px-3 py-2.5 text-xs">
                    <span className="flex items-center gap-2 text-[#163A2B]">
                      <Lock className="h-3.5 w-3.5 text-[#B98E45]" />
                      Libera no nível <strong>{course.min_tier_name || 'superior'}</strong>
                    </span>
                    <Link
                      to="/rewards"
                      className="inline-flex items-center gap-1 font-semibold text-[#24533F] underline"
                    >
                      <Award className="h-3.5 w-3.5 text-[#B98E45]" />
                      Rewards
                    </Link>
                  </div>
                )}
                {showPurchaseLock && (
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-base font-bold text-[#163A2B] tabular-nums">
                      {course.price != null ? formatBRL(course.price) : 'Consulte'}
                    </p>
                    <button
                      type="button"
                      onClick={handleBuyCourse}
                      className="hayye-btn-gold inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Comprar curso
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Módulos em acordeão */}
          <section className="space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
              Conteúdo do curso
            </h2>

            {course.modules.length === 0 ? (
              <EmptyState
                icon={<GraduationCap className="h-6 w-6" />}
                title="Sem módulos cadastrados"
                description="As aulas deste curso serão adicionadas em breve."
              />
            ) : (
              <div className="space-y-2.5">
                {course.modules.map((mod, modIdx) => {
                  const isOpen = Boolean(expandedModules[mod.id]);
                  const modDone = mod.lessons.filter((l) => isLessonDone(l)).length;

                  return (
                    <div key={mod.id} className="hayye-card overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.id)}
                        className="flex w-full items-center justify-between gap-3 p-4 text-left"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#B98E45] tabular-nums">
                            Módulo {modIdx + 1} · {modDone}/{mod.lessons.length}
                          </p>
                          <h3 className="font-serif-display text-xl font-semibold leading-tight text-[#163A2B]">
                            {mod.title}
                          </h3>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5 shrink-0 text-[#24533F]" />
                        ) : (
                          <ChevronDown className="h-5 w-5 shrink-0 text-[#24533F]" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-[#163A2B]/8 border-t border-[#163A2B]/10">
                          {mod.lessons.map((lesson) => {
                            const done = isLessonDone(lesson);
                            const isSelected = lesson.id === selectedLessonId;
                            const locked = !lesson.video_url;
                            const duration = formatDuration(lesson);

                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => {
                                  setSelectedLessonId(lesson.id);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition ${
                                  isSelected
                                    ? 'bg-[#163A2B]/[0.08]'
                                    : 'hover:bg-[#163A2B]/[0.03]'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                      done
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : locked
                                          ? 'bg-[#163A2B]/10 text-[#24533F]/60'
                                          : 'bg-[#163A2B] text-[#D9B872]'
                                    }`}
                                  >
                                    {done ? (
                                      <CheckCircle2 className="h-4 w-4" />
                                    ) : locked ? (
                                      <Lock className="h-4 w-4" />
                                    ) : (
                                      <PlayCircle className="h-4 w-4" />
                                    )}
                                  </div>

                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#163A2B] truncate">
                                      {lesson.title}
                                    </p>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#24533F]/80">
                                      {duration && (
                                        <span className="tabular-nums">{duration}</span>
                                      )}
                                      {lesson.is_preview && (
                                        <span className="font-semibold text-[#B98E45]">
                                          Amostra grátis
                                        </span>
                                      )}
                                      {locked && <span>Bloqueada</span>}
                                    </div>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
