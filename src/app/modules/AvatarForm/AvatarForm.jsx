'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import styles from './AvatarForm.module.scss'
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import LittleBookAnim from '../../components/LittleBookAnim/LittleBookAnim'

const AvatarForm = ({ user }) => {
    const fileInputRef = useRef(null)
    const [error, setError] = useState('')
    const [isPending, setIsPending] = useState(false)
    const [userImageSrc, setUserImageSrc] = useState(user?.image || 'none')
    const { data: session, update } = useSession()
    const router = useRouter()

    useEffect(() => {
        if (!user?.image || user.image === '') {
            setUserImageSrc('none')
        } else {
            setUserImageSrc(user.image)
        }
    }, [user?.image])

    const handleButtonClick = () => {
        fileInputRef.current?.click()
    }

    const handleFileChange = async (event) => {
        const file = event.target.files?.[0]
        if (!file) return


        const previousImage = userImageSrc
        const previewUrl = URL.createObjectURL(file)
        setUserImageSrc(previewUrl)

        setIsPending(true)
        setError('')
        const formData = new FormData()
        formData.append('avatar', file)

        try {
            const response = await fetch('/api/uploadAvatar', {
                method: 'POST',
                body: formData,
            })

            const data = await response.json()

            if (!response.ok) {
                setError(data.error || 'Loading error')
                setUserImageSrc(previousImage)
                return
            }

            setUserImageSrc(data.url)
            await update({ image: data.url })
            router.refresh()
        } catch (err) {
            console.error('Upload failed:', err)
            setError('Failed to load image')
            setUserImageSrc(previousImage)
        } finally {
            URL.revokeObjectURL(previewUrl)
            setIsPending(false)
            event.target.value = ''
        }
    }

    return (
        <div className={styles.avatarBlock}>
            {error && <ErrorMessage error={error} />}

            <div className={styles.avatarWrapper}>
                {userImageSrc === 'none' ? (
                    <svg width="300" height="300" viewBox="0 0 512 512" fill="none" xmlns="http://w3.org">
                        <defs>
                            <radialGradient id="softBg" cx="50%" cy="45%" r="55%">
                                <stop offset="0%" stopColor="#FAF7F0" />
                                <stop offset="100%" stopColor="#EFE8D8" />
                            </radialGradient>
                            <clipPath id="circleClip">
                                <circle cx="256" cy="256" r="256" />
                            </clipPath>
                        </defs>
                        <g clipPath="url(#circleClip)">
                            <circle cx="256" cy="256" r="256" fill="url(#softBg)" />
                            <circle cx="256" cy="186" r="98" style={{ fill: '#DFD3BC' }} />
                            <path d="M58 465C58 358 146 286 256 286C366 286 454 358 454 465V512H58V465Z" style={{ fill: '#DFD3BC' }} />
                        </g>
                    </svg>
                ) : (
                    <Image className={styles.avatar}
                        width={300}
                        height={300}
                        src={userImageSrc}
                        alt={user?.name || 'User avatar'}
                    />

                )}

                {isPending && (
                    <div className={styles.loadingOverlay}>
                        <LittleBookAnim />
                    </div>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    hidden
                />

                <button
                    type="button"
                    className={styles.pencilEditAvatar}
                    aria-label="Edit avatar"
                    onClick={handleButtonClick}
                    disabled={isPending}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                    </svg>
                </button>
            </div>

            <p>{user?.name}</p>
        </div>
    )
}

export default AvatarForm
