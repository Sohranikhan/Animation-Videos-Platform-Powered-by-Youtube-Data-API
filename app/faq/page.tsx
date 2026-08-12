import React from 'react'

export const metadata = {
  title: 'Frequently Asked Questions - SohraniPlay',
  description: 'Find answers to common questions about SohraniPlay, including movie information, trailer availability, and more.',
}


const page = () => {
    return (
        <div className="max-w-4xl mx-auto px-4 py-8 mt-20" >
            <h1 className="text-3xl font-bold tracking-tight mb-4">Frequently Asked Questions</h1>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">What is SohraniPlay?</h2>
            <p className="leading-7 mb-3 text-slate-700">SohraniPlay is an animation-focused movie discovery platform where visitors can explore animated films, trailers, upcoming releases, popular titles, collections, and other movie information.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Can I watch movies on SohraniPlay?</h2>
            <p className="leading-7 mb-3 text-slate-700">SohraniPlay primarily provides movie information and official trailer playback. When a video is available, it may be presented through an embedded video player from a third-party video platform.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Where do the trailers come from?</h2>
            <p className="leading-7 mb-3 text-slate-700">Trailers displayed on SohraniPlay may be embedded from third-party video platforms, including YouTube. The videos remain hosted by their respective platforms and are not stored directly on SohraniPlay's servers.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Are the videos uploaded by SohraniPlay?</h2>
            <p className="leading-7 mb-3 text-slate-700">No. Embedded videos are hosted by their original video providers. SohraniPlay provides the embedded player or a link to the relevant video where appropriate.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Why is a trailer sometimes unavailable?</h2>
            <p className="leading-7 mb-3 text-slate-700">A video may become unavailable if its original uploader removes it, changes its privacy settings, restricts playback, blocks embedding, or if the video platform changes its availability.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Why can't I play a particular trailer?</h2>
            <p className="leading-7 mb-3 text-slate-700">Playback can depend on the video's availability, regional restrictions, age restrictions, embedding permissions, internet connection, browser settings, or the third-party platform hosting the video.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">How often is movie information updated?</h2>
            <p className="leading-7 mb-3 text-slate-700">Movie information is updated as new titles, trailers, releases, and other relevant details become available. Some information may change after a title has already been published.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Can I request a movie or trailer?</h2>
            <p className="leading-7 mb-3 text-slate-700">Yes. If you cannot find a title you're looking for, you can contact SohraniPlay and provide the movie name and, if available, a link to its official trailer or relevant source.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Are all movies suitable for children?</h2>
            <p className="leading-7 mb-3 text-slate-700">Not necessarily. Animated movies can be made for different age groups and may contain themes, language, action, or other material that is not appropriate for young children. Parents and guardians should check the available information before allowing children to watch a title.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Why might information about a movie be incorrect?</h2>
            <p className="leading-7 mb-3 text-slate-700">Movie details can change, and information may come from different sources. Release dates, cast information, ratings, descriptions, and other details may occasionally be incomplete or outdated.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Does SohraniPlay guarantee that every listed title is currently available?</h2>
            <p className="leading-7 mb-3 text-slate-700">No. Availability can change without notice, particularly for trailers and other third-party content.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Can I use SohraniPlay without creating an account?</h2>
            <p className="leading-7 mb-3 text-slate-700">Yes. You can browse publicly available movie information and trailers without creating an account unless a particular feature specifically requires one.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">How can I report an incorrect listing?</h2>
            <p className="leading-7 mb-3 text-slate-700">If you notice an incorrect movie detail, broken trailer, misleading information, or another issue, please contact us with the title and a description of the problem.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">How can I contact SohraniPlay?</h2>
            <p className="leading-7 mb-3 text-slate-700">For questions, corrections, copyright concerns, or other matters relating to the website, please use the contact method provided on SohraniPlay.</p>
            <h2 className="text-2xl font-semibold tracking-tight mb-3">Does SohraniPlay control third-party websites?</h2>
            <p className="leading-7 mb-3 text-slate-700">No. When you follow an external link or interact with an embedded third-party service, you are using a service controlled by that third party and subject to its own policies and terms.</p>

        </div>
    )
}

export default page