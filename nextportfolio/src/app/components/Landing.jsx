import BodyImg from '../img/henley.webp';
import LHand from '../img/LHand.webp';
import RHand from '../img/RHand.webp';
import Image from 'next/image';
import CallToAction from './CallToAction';
// import Carousel from '../components/Carousel';

export default function Landing() {
    return (
        <>
          <div 
            className='
              parallax
              bg-lightAccent
              text-lightHdrClr 
              dark:text-darkHdrClr'
          >

            {/* <Carousel/> */}
            
            <div className='bodyClip'>
              <Image
                className='bodyLayer'
                width={1900}
                height={942}
                src={BodyImg}
                priority={true}
                alt='Man with hands overlapping the top of the webpage as if he is holding onto it'
              />
            </div>

            <div className="handsLayers">                
              <Image       
                className='hand LHand'        
                src={LHand}
                alt='Floating hand'
                width={575}
                height={1440}                     
              />      
              <Image       
                className='hand RHand'        
                src={RHand}
                alt='Floating hand'
                width={592}
                height={1440}                      
              />    
            </div>
              
          </div>
          
          <header 
            className='
              headerLayer
              bg-lightBG
              dark:bg-darkBG
              text-lightHdrClr 
              dark:text-darkHdrClr                 
              '
          >       

            <h1 className='headerH1'> 

              <div className='headerIntro'>                 
                Hi, I&apos;m 
              </div>  

              <div className='headerName'>
                Andrew Larson
              </div>

              <CallToAction />

            </h1>   
          </header>
        </>
    )
}