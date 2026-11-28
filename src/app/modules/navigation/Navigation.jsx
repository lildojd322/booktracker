import Link from 'next/link'

import styles from './Navigation.module.scss'
import defaultavatar from '../../../icons/defaultavatar.png'
import { getServerSession } from "next-auth/next"
import { authConfig } from '@/lib/auth'
import Image from 'next/image'


const Navigation = async () => {
    

    const session = await getServerSession(authConfig)
    return (
        <nav className={styles.navContainer}>
            <ul className={styles.navList}>
                <li className={styles.navItem}>
                    <Link href="/" className={styles.navLink}>
                        Home
                    </Link>
                </li>
                <li className={styles.navItem}>
                    {session ? <Link href={`/profile/${session.user.name}`} className={styles.navItem}>
                        {!session.user.image ? <svg className={styles.userAvatar}
                            width="36"
                            height="36"
                            viewBox="0 0 512 512"
                            fill="none"
                            xmlns="http://w3.org"
                        >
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


                                <path
                                    d="M58 465C58 358 146 286 256 286C366 286 454 358 454 465V512H58V465Z"
                                    style={{ fill: '#DFD3BC' }}
                                />
                            </g>
                        </svg> : <img className={styles.userAvatar}
                            width={36}
                            height={36}

                            src={session.user.image}
                            alt={'User avatar'}
                            
                        />}
                        {console.log(session.user.image)}
            



                    </Link> : <Link href="/signIn" className={styles.navLink}>
                        sign in
                    </Link>}

                </li>
            </ul>
        </nav>
    )
}

export default Navigation
