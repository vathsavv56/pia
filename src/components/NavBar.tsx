import { cn } from '@/utils/cn'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Folder01Icon,
  HelpCircleIcon,
  UserSquareIcon,
} from '@hugeicons/core-free-icons'
import LOGO from '@/assets/logo-favicon.svg'

interface NavBarProps {
  toggleFileExp: () => void
}

const iconButtonClass =
  'flex size-8 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:text-white/30 disabled:hover:bg-transparent disabled:hover:text-white/30 sm:size-10'

const NavBar = ({ toggleFileExp }: NavBarProps) => {
  return (
    <nav
      id="left-nav"
      className={cn(
        'border-lgray bg-dgray flex h-full w-11 shrink-0 flex-col items-center justify-between border-r p-1 sm:w-14 sm:p-2 lg:w-16',
      )}
    >
      <div
        id="nav-top"
        className="flex w-full flex-col items-center gap-2 pt-3 sm:pt-4"
      >
        <div
          id="logo"
          className={cn('flex size-8 items-center justify-center sm:size-10')}
        >
          <img src={LOGO} alt="logo" className="w-6 sm:w-8" />
        </div>

        <button
          type="button"
          id="file-exp-toggle"
          aria-label="Toggle file explorer"
          className={iconButtonClass}
          onClick={toggleFileExp}
        >
          <HugeiconsIcon
            icon={Folder01Icon}
            className="size-5 sm:size-6"
            aria-hidden
          />
        </button>
      </div>

      <div
        id="nav-bottom"
        className="flex w-full flex-col items-center gap-2 pb-3 sm:pb-4"
      >
        <button
          type="button"
          id="help"
          aria-label="Help"
          disabled
          title="Not built yet"
          className={iconButtonClass}
        >
          <HugeiconsIcon
            icon={HelpCircleIcon}
            className="size-5 sm:size-6"
            aria-hidden
          />
        </button>
        <button
          type="button"
          id="account"
          aria-label="Account"
          disabled
          title="Not built yet"
          className={iconButtonClass}
        >
          <HugeiconsIcon
            icon={UserSquareIcon}
            className="size-5 sm:size-6"
            aria-hidden
          />
        </button>
      </div>
    </nav>
  )
}

export default NavBar
