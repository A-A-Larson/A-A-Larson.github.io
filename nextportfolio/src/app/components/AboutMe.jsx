import Image from 'next/image';
import About from '../img/Blackshirt.webp';
import Timeline from './Timeline';
import timeline from '../data/timeline';

export default function AboutMe() {

    return (
        <div
            className='aboutLayout
                      text-lightHdrClr
                      dark:text-darkHdrClr'>

            <h2 className='aboutH2'>About Me</h2>

            <div className='aboutTimeline'>
              <Timeline entries={timeline} />
            </div>

            <Image
              className='aboutImg'
              src={About}
              width={985}
              height={911}
              alt='A profile picture of Andrew Larson'
            />

          </div>
    )
}
